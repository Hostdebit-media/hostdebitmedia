import type { APIRoute } from "astro";
import { getNewsletterEnv, hashToken, html } from "../../../lib/newsletter";

export const GET: APIRoute = async ({ request, locals }) => {
  const env = getNewsletterEnv(locals);
  if (env.NEWSLETTER_ENABLED !== "true" || !env.NEWSLETTER_DB) return html(503, "Newsletter unavailable", "The newsletter service is temporarily unavailable.");
  const token = new URL(request.url).searchParams.get("token") ?? "";
  if (!/^[a-f0-9]{64}$/.test(token)) return html(400, "Invalid confirmation link", "This confirmation link is invalid or incomplete.");
  const tokenHash = await hashToken(token);
  const pending = await env.NEWSLETTER_DB.prepare("SELECT expires_at FROM newsletter_pending WHERE token_hash = ? AND status = 'pending'").bind(tokenHash).first<{ expires_at: string }>();
  if (!pending || Date.parse(pending.expires_at) <= Date.now()) return html(410, "Confirmation link expired", "This link is invalid or expired. You can request a new confirmation from the newsletter page.");
  return new Response(`<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Confirm newsletter</title><main style="max-width:42rem;margin:4rem auto;padding:0 1rem;font:16px/1.6 system-ui"><h1>Confirm your subscription</h1><p>Confirm that you want to receive the Hostdebit Media newsletter.</p><form method="post" action="/api/newsletter/confirm"><input type="hidden" name="token" value="${token}"><button type="submit">Confirm subscription</button></form></main></html>`, { status: 200, headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff" } });
};

export const POST: APIRoute = async ({ request, locals }) => {
  const env = getNewsletterEnv(locals);
  if (env.NEWSLETTER_ENABLED !== "true" || !env.NEWSLETTER_DB) return html(503, "Newsletter unavailable", "The newsletter service is temporarily unavailable.");
  let token = "";
  try { token = String((await request.formData()).get("token") ?? ""); }
  catch { return html(400, "Invalid request", "The confirmation request could not be read."); }
  if (!/^[a-f0-9]{64}$/.test(token)) return html(400, "Invalid confirmation link", "This confirmation link is invalid or incomplete.");
  const tokenHash = await hashToken(token);
  const pending = await env.NEWSLETTER_DB.prepare("SELECT email, created_at, expires_at, unsubscribe_token_hash FROM newsletter_pending WHERE token_hash = ? AND status = 'pending'").bind(tokenHash).first<{ email: string; created_at: string; expires_at: string; unsubscribe_token_hash: string | null }>();
  if (!pending || Date.parse(pending.expires_at) <= Date.now()) {
    if (pending) await env.NEWSLETTER_DB.prepare("DELETE FROM newsletter_pending WHERE token_hash = ?").bind(tokenHash).run();
    return html(410, "Confirmation link expired", "This link is invalid or expired. Please return to the newsletter page and submit your address again.");
  }
  if (!pending.unsubscribe_token_hash) return html(503, "Newsletter unavailable", "The subscription could not be completed. Please contact the website team.");
  const now = new Date().toISOString();
  await env.NEWSLETTER_DB.batch([
    env.NEWSLETTER_DB.prepare("INSERT INTO newsletter_subscribers (email, status, consent_at, confirmed_at, unsubscribe_token_hash, created_at, updated_at) VALUES (?, 'subscribed', ?, ?, ?, ?, ?) ON CONFLICT(email) DO UPDATE SET status = 'subscribed', consent_at = excluded.consent_at, confirmed_at = excluded.confirmed_at, unsubscribed_at = NULL, unsubscribe_token_hash = excluded.unsubscribe_token_hash, updated_at = excluded.updated_at").bind(pending.email, pending.created_at, now, pending.unsubscribe_token_hash, now, now),
    env.NEWSLETTER_DB.prepare("DELETE FROM newsletter_pending WHERE token_hash = ?").bind(tokenHash),
  ]);
  return html(200, "Subscription confirmed", "Your Hostdebit Media newsletter subscription is now active. You can unsubscribe at any time using the link in your confirmation email.");
};
