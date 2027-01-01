import type { APIRoute } from "astro";
import { env } from "cloudflare:workers";
import { normalizeContactInput } from "../../lib/contact-validation.mjs";

type RateLimiter = {
  limit: (options: { key: string }) => Promise<{ success: boolean }>;
};

type ContactEnv = {
  CONTACT_ENABLED?: string;
  CONTACT_TO_EMAIL?: string;
  RESEND_FROM_EMAIL?: string;
  RESEND_API_KEY?: string;
  TURNSTILE_SECRET_KEY?: string;
  TURNSTILE_SITE_KEY?: string;
  ENVIRONMENT?: string;
  LEAD_LIMITER?: RateLimiter;
};

function json(status: number, body: Record<string, unknown>) {
  return Response.json(body, {
    status,
    headers: { "Cache-Control": "no-store", "Pragma": "no-cache" },
  });
}

function getEnv(_locals: unknown): ContactEnv {
  return env as unknown as ContactEnv;
}

async function verifyTurnstile(token: string, secret: string, remoteIp: string, expectedHostname: string) {
  const body = new URLSearchParams({ secret, response: token });
  if (remoteIp) body.set("remoteip", remoteIp);

  const response = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body,
    signal: AbortSignal.timeout(8_000),
  });
  if (!response.ok) return false;

  const result = await response.json() as { success?: boolean; hostname?: string };
  return result.success === true && result.hostname === expectedHostname;
}

export const GET: APIRoute = () => json(405, { error: "Method not allowed." });

export const POST: APIRoute = async ({ request, locals }) => {
  const env = getEnv(locals);

  // Fail closed until a dedicated Preview configuration has been provisioned.
  if (
    env.CONTACT_ENABLED !== "true" ||
    !env.CONTACT_TO_EMAIL ||
    !env.RESEND_FROM_EMAIL ||
    !env.RESEND_API_KEY ||
    !env.TURNSTILE_SECRET_KEY ||
    !env.TURNSTILE_SITE_KEY ||
    !env.LEAD_LIMITER
  ) {
    return json(503, { error: "The contact form is temporarily unavailable. Please use the published email address." });
  }

  const remoteIp = request.headers.get("cf-connecting-ip") ?? "";
  if (!remoteIp) return json(403, { error: "Request could not be verified." });

  try {
    const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(remoteIp));
    const rateKey = [...new Uint8Array(digest)].slice(0, 16).map(byte => byte.toString(16).padStart(2, "0")).join("");
    const rate = await env.LEAD_LIMITER.limit({ key: rateKey });
    if (!rate.success) return json(429, { error: "Too many submissions. Please try again later." });
  } catch {
    return json(503, { error: "The contact service is temporarily unavailable." });
  }

  const contentType = request.headers.get("content-type") ?? "";
  const declaredLength = Number(request.headers.get("content-length") ?? "0");
  if (declaredLength > 16_384) return json(413, { error: "Request is too large." });

  let input: Record<string, unknown>;
  try {
    const rawBody = await request.arrayBuffer();
    if (rawBody.byteLength > 16_384) return json(413, { error: "Request is too large." });
    const boundedRequest = new Request(request.url, {
      method: "POST",
      headers: request.headers,
      body: rawBody,
    });
    if (contentType.includes("application/json")) {
      input = await boundedRequest.json() as Record<string, unknown>;
    } else if (contentType.includes("application/x-www-form-urlencoded") || contentType.includes("multipart/form-data")) {
      const form = await boundedRequest.formData();
      input = Object.fromEntries(form.entries());
    } else {
      return json(415, { error: "Unsupported content type." });
    }
  } catch {
    return json(400, { error: "Invalid request body." });
  }

  if (!input || typeof input !== "object" || Array.isArray(input)) {
    return json(400, { error: "Invalid request body." });
  }

  const validation = normalizeContactInput(input);
  if (!validation.ok) {
    if (validation.reason === "spam") return json(200, { ok: true });
    return json(400, { error: "Please check the form fields and try again.", field: validation.field });
  }

  const token = String(input["cf-turnstile-response"] ?? input.turnstileToken ?? "").trim();
  if (!token || token.length > 2048) return json(400, { error: "Please complete the anti-spam verification." });

  try {
    const expectedHostname = new URL(request.url).hostname;
    const verified = await verifyTurnstile(token, env.TURNSTILE_SECRET_KEY, remoteIp, expectedHostname);
    if (!verified) return json(403, { error: "Anti-spam verification failed. Please try again." });
  } catch {
    return json(503, { error: "Verification is temporarily unavailable. Please try again." });
  }

  const { name, email, subject, message } = validation.value;
  const resendPayload = {
    from: env.RESEND_FROM_EMAIL,
    to: [env.CONTACT_TO_EMAIL],
    reply_to: email,
    subject: `[Hostdebit Media contact] ${subject}`,
    text: [
      "New contact form submission",
      "",
      `Name: ${name}`,
      `Email: ${email}`,
      `Subject: ${subject}`,
      "",
      message,
    ].join("\n"),
  };

  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${env.RESEND_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(resendPayload),
      signal: AbortSignal.timeout(10_000),
    });

    if (!response.ok) {
      // Do not log or return provider response bodies; they may contain PII.
      return json(502, { error: "Your message could not be delivered. Please try again later or use the published email address." });
    }
    return json(200, { ok: true, message: "Your message has been sent." });
  } catch {
    return json(502, { error: "Your message could not be delivered. Please try again later or use the published email address." });
  }
};
