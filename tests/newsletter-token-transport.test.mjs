import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const root = new URL("../", import.meta.url);
const subscribe = readFileSync(new URL("src/pages/api/newsletter/subscribe.ts", root), "utf8");
const confirm = readFileSync(new URL("src/pages/api/newsletter/confirm.ts", root), "utf8");
const unsubscribe = readFileSync(new URL("src/pages/api/newsletter/unsubscribe.ts", root), "utf8");
const tokenScript = readFileSync(new URL("public/newsletter-token-link.js", root), "utf8");

test("newsletter emails carry confirmation and unsubscribe tokens only in URL fragments", () => {
  assert.match(subscribe, /\/api\/newsletter\/confirm#token=/);
  assert.match(subscribe, /\/api\/newsletter\/unsubscribe#token=/);
  assert.doesNotMatch(subscribe, /\/api\/newsletter\/(?:confirm|unsubscribe)\?token=/);
});

test("token landing endpoints do not read URL query parameters", () => {
  assert.doesNotMatch(confirm, /searchParams\.get\(["']token/);
  assert.doesNotMatch(unsubscribe, /searchParams\.get\(["']token/);
  assert.match(confirm, /Referrer-Policy": "no-referrer"/);
  assert.match(unsubscribe, /Referrer-Policy": "no-referrer"/);
});

test("browser extracts fragment tokens and submits them in a POST body", () => {
  assert.match(tokenScript, /location\.hash/);
  assert.match(tokenScript, /history\.replaceState/);
  assert.match(tokenScript, /tokenInput\.value = token/);
  assert.match(confirm, /method="post"/);
  assert.match(unsubscribe, /method="post"/);
});
