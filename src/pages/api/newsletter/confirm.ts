import type { APIRoute } from "astro";
import { getNewsletterEnv, hashToken, html } from "../../../lib/newsletter";

export const POST: APIRoute = () => html(405, "Method not allowed", "Use the confirmation link from your newsletter email.");

export const GET: APIRoute = async ({ request, locals }) => {
  const env = getNewsletterEnv(locals);
  if (env.NEWSLETTER_ENABLED !== "true" || !env.NEWSLETTER_DB) return html(503, "Newsletter unavailable", "The newsletter service is temporarily unavailable.");
  const token = new URL(request.url).searchParams.get("token") ?? "";
  if (!/^[a-f0-9]{64}$/.test(token)) return html(400, "Invalid confirmation link", "This confirmation link is invalid or incomplete.");
  const tokenHash = await hashToken(token);
  const pending = await env.NEWSLETTER_DB.prepare("SELECT email, expires_at, unsubscribe_token_hash FROM newsletter_pending WHERE token_hash = ? AND status = 'pending'").bind(tokenHash).first<{ email: string; expires_at: string; unsubscribe_token_hash: string | null }>();
  if (!pending) return html(410, "Confirmation link expired", "This link is invalid, expired or has already been used. You can request a new confirmation from the newsletter page.");
  if (Date.parse(pending.expires_at) <= Date.now()) {
    await env.NEWSLETTER_DB.prepare("DELETE FROM newsletter_pending WHERE token_hash = ?").bind(tokenHash).run();
    return html(410, "Confirmation link expired", "Please return to the newsletter page and submit your address again.");
  }
  if (!pending.unsubscribe_token_hash) return html(503, "Newsletter unavailable", "The subscription could not be completed. Please contact the website team.");
  const now = new Date().toISOString();
  await env.NEWSLETTER_DB.batch([
    env.NEWSLETTER_DB.prepare("INSERT INTO newsletter_subscribers (email, status, consent_at, confirmed_at, unsubscribe_token_hash, created_at, updated_at) VALUES (?, 'subscribed', ?, ?, ?, ?, ?) ON CONFLICT(email) DO UPDATE SET status = 'subscribed', consent_at = excluded.consent_at, confirmed_at = excluded.confirmed_at, unsubscribed_at = NULL, unsubscribe_token_hash = excluded.unsubscribe_token_hash, updated_at = excluded.updated_at").bind(pending.email, pending.expires_at, now, pending.unsubscribe_token_hash, now, now),
    env.NEWSLETTER_DB.prepare("DELETE FROM newsletter_pending WHERE token_hash = ?").bind(tokenHash),
  ]);
  return html(200, "Subscription confirmed", "Your Hostdebit Media newsletter subscription is now active. You can unsubscribe at any time using the link in your confirmation email.");
};
