import type { APIRoute } from "astro";
import { getNewsletterEnv, hashToken, json, randomToken, rateLimit, sendResend, validEmail } from "../../../lib/newsletter";

export const GET: APIRoute = () => json(405, { error: "Method not allowed." });

export const POST: APIRoute = async ({ request, locals }) => {
  const env = getNewsletterEnv(locals);
  if (env.NEWSLETTER_ENABLED !== "true" || !env.NEWSLETTER_DB || !env.NEWSLETTER_LIMITER || !env.RESEND_API_KEY || !env.RESEND_FROM_EMAIL) return json(503, { error: "Newsletter subscriptions are temporarily unavailable." });
  const declaredLength = Number(request.headers.get("content-length") ?? "0");
  if (declaredLength > 8192) return json(413, { error: "Request is too large." });
  let input: Record<string, unknown>;
  try {
    const raw = await request.arrayBuffer();
    if (raw.byteLength > 8192) return json(413, { error: "Request is too large." });
    const bounded = new Request(request.url, { method: "POST", headers: request.headers, body: raw });
    const type = request.headers.get("content-type") ?? "";
    if (type.includes("application/json")) input = await bounded.json() as Record<string, unknown>;
    else if (type.includes("application/x-www-form-urlencoded") || type.includes("multipart/form-data")) input = Object.fromEntries((await bounded.formData()).entries());
    else return json(415, { error: "Unsupported content type." });
  } catch { return json(400, { error: "Invalid request body." }); }
  if (!input || typeof input !== "object" || Array.isArray(input)) return json(400, { error: "Invalid request body." });
  if (typeof input.website === "string" && input.website.trim()) return json(200, { ok: true });
  if (!validEmail(input.email) || (input.consent !== "true" && input.consent !== true)) return json(400, { error: "Enter a valid email address and confirm the newsletter consent." });
  try { if (!(await rateLimit(request, env.NEWSLETTER_LIMITER))) return json(429, { error: "Too many requests. Please try again later." }); }
  catch { return json(503, { error: "Newsletter subscriptions are temporarily unavailable." }); }

  const email = input.email.trim().toLowerCase();
  let existing: { status: string } | null;
  try {
    existing = await env.NEWSLETTER_DB.prepare("SELECT status FROM newsletter_subscribers WHERE email = ?").bind(email).first<{ status: string }>();
  } catch {
    // Never expose internal D1 errors to the caller.
    return json(503, { error: "Newsletter subscriptions are temporarily unavailable." });
  }
  if (existing?.status === "subscribed") return json(200, { ok: true, message: "If the address can be subscribed, a confirmation email will be sent." });

  const confirmationToken = randomToken();
  const unsubscribeToken = randomToken();
  const confirmationHash = await hashToken(confirmationToken);
  const unsubscribeHash = await hashToken(unsubscribeToken);
  const now = new Date();
  const createdAt = now.toISOString();
  const expiresAt = new Date(now.getTime() + 24 * 60 * 60 * 1000).toISOString();
  try {
    await env.NEWSLETTER_DB.batch([
      env.NEWSLETTER_DB.prepare("DELETE FROM newsletter_pending WHERE expires_at <= ?").bind(createdAt),
      env.NEWSLETTER_DB.prepare("DELETE FROM newsletter_pending WHERE email = ?").bind(email),
      env.NEWSLETTER_DB.prepare("INSERT INTO newsletter_pending (token_hash, email, created_at, expires_at, status, unsubscribe_token_hash) VALUES (?, ?, ?, ?, 'pending', ?)").bind(confirmationHash, email, createdAt, expiresAt, unsubscribeHash),
    ]);
  } catch {
    return json(503, { error: "Newsletter subscriptions are temporarily unavailable." });
  }
  const origin = new URL(request.url).origin;
  // Tokens live in URL fragments: browsers do not send fragments in HTTP requests or Referer headers.
  const confirmUrl = new URL("/api/newsletter/confirm#token=" + confirmationToken, origin).toString();
  const cancelUrl = new URL("/api/newsletter/unsubscribe#token=" + unsubscribeToken, origin).toString();
  const sent = await sendResend(env, email, "Confirm your Hostdebit Media newsletter subscription", [
    "You requested to subscribe to the Hostdebit Media newsletter.", "",
    "Confirm your subscription within 24 hours:", confirmUrl, "",
    "If you did not request this, cancel the request here:", cancelUrl, "",
    "Your address will not be subscribed until you confirm.",
  ].join("\n"));
  if (!sent) {
    try {
      await env.NEWSLETTER_DB.prepare("DELETE FROM newsletter_pending WHERE token_hash = ?").bind(confirmationHash).run();
    } catch {
      // The pending row expires automatically; do not leak cleanup failures.
    }
    return json(502, { error: "The confirmation email could not be sent. Please try again later." });
  }
  return json(200, { ok: true, message: "Check your inbox for a confirmation link. Your subscription is not active until you confirm." });
};
