import type { APIRoute } from "astro";
import { getNewsletterEnv, hashToken, html } from "../../../lib/newsletter";

const TOKEN_PATTERN = /^[a-f0-9]{64}$/;

export const GET: APIRoute = async ({ locals }) => {
  const env = getNewsletterEnv(locals);
  if (env.NEWSLETTER_ENABLED !== "true" || !env.NEWSLETTER_DB) {
    return html(503, "Newsletter unavailable", "The newsletter service is temporarily unavailable.");
  }
  return new Response(`<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><meta name="referrer" content="no-referrer"><title>Unsubscribe</title><main style="max-width:42rem;margin:4rem auto;padding:0 1rem;font:16px/1.6 system-ui"><h1>Unsubscribe from Hostdebit Media</h1><p>Confirm that you want to stop receiving the newsletter.</p><form method="post" action="/api/newsletter/unsubscribe" data-newsletter-token-form><input type="hidden" name="token"><button type="submit" disabled>Confirm unsubscribe</button><p role="status" aria-live="polite"></p></form></main><script type="module" src="/newsletter-token-link.js"></script></html>`, { status: 200, headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store", "Referrer-Policy": "no-referrer", "X-Content-Type-Options": "nosniff" } });
};

export const POST: APIRoute = async ({ request, locals }) => {
  const env = getNewsletterEnv(locals);
  if (env.NEWSLETTER_ENABLED !== "true" || !env.NEWSLETTER_DB) return html(503, "Newsletter unavailable", "The newsletter service is temporarily unavailable.");
  let token = "";
  try { token = String((await request.formData()).get("token") ?? ""); }
  catch { return html(400, "Invalid request", "The unsubscribe request could not be read."); }
  if (!TOKEN_PATTERN.test(token)) return html(400, "Invalid unsubscribe link", "This unsubscribe link is invalid.");
  const tokenHash = await hashToken(token);
  const now = new Date().toISOString();
  try {
    await env.NEWSLETTER_DB.batch([
      env.NEWSLETTER_DB.prepare("UPDATE newsletter_subscribers SET status = 'unsubscribed', unsubscribed_at = ?, updated_at = ? WHERE unsubscribe_token_hash = ? AND status = 'subscribed'").bind(now, now, tokenHash),
      env.NEWSLETTER_DB.prepare("DELETE FROM newsletter_pending WHERE unsubscribe_token_hash = ?").bind(tokenHash),
    ]);
  } catch {
    return html(503, "Newsletter unavailable", "The newsletter service is temporarily unavailable.");
  }
  return html(200, "Unsubscribe request processed", "If this link matched an active subscription or pending request, it has now been cancelled.");
};
