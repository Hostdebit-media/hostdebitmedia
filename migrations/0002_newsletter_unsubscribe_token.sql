-- Add a separately generated unsubscribe token hash to pending signups.
-- The raw token is only included in the confirmation email and is never persisted.
ALTER TABLE newsletter_pending ADD COLUMN unsubscribe_token_hash TEXT;
CREATE UNIQUE INDEX IF NOT EXISTS idx_newsletter_pending_unsubscribe_token
  ON newsletter_pending (unsubscribe_token_hash);
