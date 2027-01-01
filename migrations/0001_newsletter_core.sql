-- Newsletter persistence foundation.
-- Safe to apply to a fresh Preview database; CREATE IF NOT EXISTS preserves
-- the already-existing Production newsletter_pending table if ever applied there.
PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS newsletter_pending (
  token_hash TEXT PRIMARY KEY,
  email TEXT NOT NULL,
  created_at TEXT NOT NULL,
  expires_at TEXT NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('pending', 'processing'))
);

CREATE INDEX IF NOT EXISTS idx_newsletter_pending_expires_at
  ON newsletter_pending (expires_at);

CREATE TABLE IF NOT EXISTS newsletter_subscribers (
  email TEXT PRIMARY KEY,
  status TEXT NOT NULL CHECK (status IN ('subscribed', 'unsubscribed')),
  consent_at TEXT NOT NULL,
  confirmed_at TEXT,
  unsubscribed_at TEXT,
  unsubscribe_token_hash TEXT UNIQUE,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CHECK (
    (status = 'subscribed' AND confirmed_at IS NOT NULL AND unsubscribed_at IS NULL)
    OR
    (status = 'unsubscribed' AND unsubscribed_at IS NOT NULL)
  )
);

CREATE INDEX IF NOT EXISTS idx_newsletter_subscribers_status
  ON newsletter_subscribers (status);

CREATE TABLE IF NOT EXISTS newsletter_outbox (
  id TEXT PRIMARY KEY,
  event_type TEXT NOT NULL CHECK (
    event_type IN ('send_confirmation', 'sync_subscriber', 'unsubscribe_contact')
  ),
  subscriber_email TEXT NOT NULL,
  encrypted_payload TEXT,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (
    status IN ('pending', 'processing', 'sent', 'failed')
  ),
  attempts INTEGER NOT NULL DEFAULT 0 CHECK (attempts >= 0),
  next_attempt_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  lease_expires_at TEXT,
  idempotency_key TEXT NOT NULL UNIQUE,
  last_error_code TEXT,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_newsletter_outbox_due
  ON newsletter_outbox (status, next_attempt_at);

CREATE INDEX IF NOT EXISTS idx_newsletter_outbox_lease
  ON newsletter_outbox (status, lease_expires_at);
