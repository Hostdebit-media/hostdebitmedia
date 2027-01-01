import test from "node:test";
import assert from "node:assert/strict";
import { normalizeContactInput } from "../src/lib/contact-validation.mjs";

const valid = {
  name: "Example Person",
  email: "Person@Example.com",
  subject: "Editorial correction",
  message: "Please review the factual statement in this guide.",
};

test("normalizes valid contact fields", () => {
  const result = normalizeContactInput(valid);
  assert.equal(result.ok, true);
  if (result.ok) {
    assert.equal(result.value.email, "person@example.com");
    assert.equal(result.value.name, "Example Person");
  }
});

test("rejects malformed email and out-of-range fields", () => {
  assert.equal(normalizeContactInput({ ...valid, email: "not-an-email" }).ok, false);
  assert.equal(normalizeContactInput({ ...valid, name: "x" }).ok, false);
  assert.equal(normalizeContactInput({ ...valid, subject: "Hi" }).ok, false);
  assert.equal(normalizeContactInput({ ...valid, message: "too short" }).ok, false);
  assert.equal(normalizeContactInput({ ...valid, message: "x".repeat(5001) }).ok, false);
});

test("honeypot submissions are silently discarded", () => {
  assert.deepEqual(normalizeContactInput({ ...valid, website: "https://spam.example" }), {
    ok: false,
    reason: "spam",
  });
});

test("normalizes whitespace without allowing newline injection", () => {
  const result = normalizeContactInput({ ...valid, name: "  Example   Person  " });
  assert.equal(result.ok, true);
  if (result.ok) assert.equal(result.value.name, "Example Person");
  assert.equal(normalizeContactInput({ ...valid, email: "person@example.com\nBcc:bad@example.com" }).ok, false);
  // Newlines in name/subject are collapsed to spaces by normalization, so they
  // can never reach the email subject or body as header injection.
  const injected = normalizeContactInput({ ...valid, subject: "Correction\nBcc:bad@example.com", name: "Example\nPerson" });
  assert.equal(injected.ok, true);
  if (injected.ok) {
    assert.equal(injected.value.subject, "Correction Bcc:bad@example.com");
    assert.equal(injected.value.name, "Example Person");
  }
});
