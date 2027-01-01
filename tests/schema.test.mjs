import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";

const migration = readFileSync(
  new URL("../migrations/0001_newsletter_core.sql", import.meta.url),
  "utf8",
);
const migration2 = readFileSync(
  new URL("../migrations/0002_newsletter_unsubscribe_token.sql", import.meta.url),
  "utf8",
);

function database() {
  const db = new DatabaseSync(":memory:");
  db.exec(migration);
  db.exec(migration2);
  return db;
}

function columns(db, table) {
  return db.prepare(`PRAGMA table_info("${table}")`).all().map((column) => column.name);
}

test("newsletter migration creates the pending, subscriber and outbox tables", () => {
  const db = database();
  const names = db.prepare(
    "SELECT name FROM sqlite_master WHERE type = 'table' ORDER BY name",
  ).all().map((row) => row.name);
  assert.ok(names.includes("newsletter_pending"));
  assert.ok(names.includes("newsletter_subscribers"));
  assert.ok(names.includes("newsletter_outbox"));
  db.close();
});

test("pending tokens are represented by hashes and retain expiry/status fields", () => {
  const db = database();
  assert.deepEqual(columns(db, "newsletter_pending"), [
    "token_hash", "email", "created_at", "expires_at", "status", "unsubscribe_token_hash",
  ]);
  db.prepare(
    "INSERT INTO newsletter_pending (token_hash, email, created_at, expires_at, status) VALUES (?, ?, ?, ?, ?)",
  ).run("sha256:example", "person@example.test", "2027-01-01T00:00:00Z", "2027-01-02T00:00:00Z", "pending");
  assert.throws(() => db.prepare(
    "INSERT INTO newsletter_pending (token_hash, email, created_at, expires_at, status) VALUES (?, ?, ?, ?, ?)",
  ).run("another-hash", "person@example.test", "2027-01-01T00:00:00Z", "2027-01-02T00:00:00Z", "invalid"));
  db.close();
});

test("subscriber state enforces confirmed subscription and unsubscribe timestamps", () => {
  const db = database();
  db.prepare(
    "INSERT INTO newsletter_subscribers (email, status, consent_at, confirmed_at) VALUES (?, 'subscribed', ?, ?)",
  ).run("person@example.test", "2027-01-01T00:00:00Z", "2027-01-01T00:01:00Z");
  assert.throws(() => db.prepare(
    "INSERT INTO newsletter_subscribers (email, status, consent_at) VALUES (?, 'subscribed', ?)",
  ).run("invalid@example.test", "2027-01-01T00:00:00Z"));
  db.prepare(
    "UPDATE newsletter_subscribers SET status = 'unsubscribed', unsubscribed_at = ?, updated_at = ? WHERE email = ?",
  ).run("2027-01-02T00:00:00Z", "2027-01-02T00:00:00Z", "person@example.test");
  assert.equal(
    db.prepare("SELECT status FROM newsletter_subscribers WHERE email = ?").get("person@example.test").status,
    "unsubscribed",
  );
  db.close();
});

test("outbox enforces idempotency, retry state and encrypted-only token payload storage", () => {
  const db = database();
  const outboxColumns = columns(db, "newsletter_outbox");
  assert.ok(outboxColumns.includes("encrypted_payload"));
  assert.ok(outboxColumns.includes("idempotency_key"));
  assert.ok(outboxColumns.includes("attempts"));
  assert.ok(outboxColumns.includes("lease_expires_at"));
  assert.ok(!outboxColumns.includes("raw_token"));
  db.prepare(
    "INSERT INTO newsletter_outbox (id, event_type, subscriber_email, encrypted_payload, idempotency_key) VALUES (?, ?, ?, ?, ?)",
  ).run("event-1", "send_confirmation", "person@example.test", "enc:v1:ciphertext", "confirmation:person@example.test:1");
  assert.throws(() => db.prepare(
    "INSERT INTO newsletter_outbox (id, event_type, subscriber_email, idempotency_key) VALUES (?, ?, ?, ?)",
  ).run("event-2", "send_confirmation", "person@example.test", "confirmation:person@example.test:1"));
  assert.throws(() => db.prepare(
    "INSERT INTO newsletter_outbox (id, event_type, subscriber_email, idempotency_key) VALUES (?, ?, ?, ?)",
  ).run("event-3", "invalid_event", "person@example.test", "invalid:1"));
  db.close();
});

test("migration is idempotent", () => {
  const db = database();
  assert.doesNotThrow(() => db.exec(migration));
  db.close();
});

test("pending unsubscribe tokens are unique hashes and never stored as raw tokens", () => {
  const db = database();
  const names = columns(db, "newsletter_pending");
  assert.ok(names.includes("unsubscribe_token_hash"));
  db.prepare("INSERT INTO newsletter_pending (token_hash, email, created_at, expires_at, status, unsubscribe_token_hash) VALUES (?, ?, ?, ?, 'pending', ?)").run("confirm-hash-1", "one@example.test", "2027-01-01T00:00:00Z", "2027-01-02T00:00:00Z", "unsubscribe-hash");
  assert.throws(() => db.prepare("INSERT INTO newsletter_pending (token_hash, email, created_at, expires_at, status, unsubscribe_token_hash) VALUES (?, ?, ?, ?, 'pending', ?)").run("confirm-hash-2", "two@example.test", "2027-01-01T00:00:00Z", "2027-01-02T00:00:00Z", "unsubscribe-hash"));
  assert.ok(!names.includes("unsubscribe_token"));
  db.close();
});
