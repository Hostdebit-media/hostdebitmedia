import test from "node:test";
import assert from "node:assert/strict";
import { buildRedirectPolicy, followChain, MAX_REDIRECTS } from "../scripts/validate-url-matrix.mjs";

const PROD = "https://hostdebitmedia.com/";
const PREVIEW = "https://hostdebitmedia-preview.hdmd.workers.dev";

function policyFor(url, preview) {
  return buildRedirectPolicy(url, preview, []);
}

/** Minimal Response-like stub for the chain follower. */
function stubResponse(status, headers, body) {
  return {
    status,
    headers: new Headers(headers),
    text: async () => body ?? "",
    body: null,
  };
}

function mockFetch(routes) {
  const calls = [];
  const fetchImpl = async (url) => {
    calls.push(url);
    const route = routes.get(url);
    if (!route) throw new Error(`unexpected URL ${url}`);
    return route;
  };
  return { fetchImpl, calls };
}

test("approved same-site redirects are followed to the final destination", async () => {
  const html = '<!doctype html><html><head><link rel="canonical" href="https://hostdebitmedia.com/software/"></head></html>';
  const { fetchImpl, calls } = mockFetch(new Map([
    [PROD, stubResponse(301, { "content-type": "text/html", location: "https://www.hostdebitmedia.com/" })],
    ["https://www.hostdebitmedia.com/", stubResponse(200, { "content-type": "text/html" }, html)],
  ]));
  const result = await followChain(PROD, fetchImpl, policyFor(PROD));
  assert.equal(result.status, "200");
  assert.equal(result.error_class, "NONE");
  assert.equal(result.final_url, "https://www.hostdebitmedia.com/");
  assert.equal(result.canonical, "https://hostdebitmedia.com/software/");
  assert.equal(result.redirect_chain, "301->https://www.hostdebitmedia.com/");
  assert.equal(calls.length, 2);
});

test("cross-host redirects are classified REDIRECT_EXTERNAL and never followed", async () => {
  const { fetchImpl, calls } = mockFetch(new Map([
    [PROD, stubResponse(302, { location: "https://evil.example.com/steal" })],
  ]));
  const result = await followChain(PROD, fetchImpl, policyFor(PROD));
  assert.equal(result.status, "302");
  assert.equal(result.error_class, "REDIRECT_EXTERNAL");
  assert.ok(result.redirect_chain.includes("EXTERNAL:evil.example.com"));
  assert.equal(result.final_url, PROD);
  assert.equal(calls.length, 1, "the external host must not be fetched");
});

test("preview-origin host is approved only when --preview is used", async () => {
  const previewUrl = PREVIEW + "software/";
  // A redirect from the Preview origin back to the site's canonical host is
  // always within the approved set (SITE_CANONICAL_HOSTS), so it is followed.
  const { fetchImpl, calls } = mockFetch(new Map([
    [previewUrl, stubResponse(301, { location: "https://hostdebitmedia.com/software/" })],
    ["https://hostdebitmedia.com/software/", stubResponse(200, { "content-type": "text/html" }, "<html></html>")],
  ]));
  const withPreview = await followChain(previewUrl, fetchImpl, buildRedirectPolicy(previewUrl, PREVIEW, []));
  assert.equal(withPreview.error_class, "NONE");
  assert.equal(withPreview.final_url, "https://hostdebitmedia.com/software/");
  assert.equal(calls.length, 2);

  // The Preview hostname itself is only approved when --preview is passed.
  const withoutPreviewPolicy = buildRedirectPolicy(PROD, undefined, []);
  assert.ok(!withoutPreviewPolicy.allowedHosts.has("hostdebitmedia-preview.hdmd.workers.dev"));
  const withPreviewPolicy = buildRedirectPolicy(PROD, PREVIEW, []);
  assert.ok(withPreviewPolicy.allowedHosts.has("hostdebitmedia-preview.hdmd.workers.dev"));
});

test("a repeating chain is classified REDIRECT_LOOP", async () => {
  const { fetchImpl } = mockFetch(new Map([
    [PROD, stubResponse(301, { location: "/a" })],
    ["https://hostdebitmedia.com/a", stubResponse(301, { location: "/b" })],
    ["https://hostdebitmedia.com/b", stubResponse(301, { location: "/" })],
  ]));
  const result = await followChain(PROD, fetchImpl, policyFor(PROD));
  assert.equal(result.error_class, "REDIRECT_LOOP");
  assert.ok(result.redirect_chain.includes("LOOP:"));
});

test("an endless non-repeating chain is classified MAX_HOPS, not REDIRECT_LOOP", async () => {
  const routes = new Map();
  for (let i = 0; i <= MAX_REDIRECTS + 2; i++) {
    routes.set(
      `https://hostdebitmedia.com/hop${i}`,
      stubResponse(301, { location: i === 0 ? "/hop1" : `/hop${i + 1}` }),
    );
  }
  routes.set(PROD, stubResponse(301, { location: "/hop1" }));
  const { fetchImpl, calls } = mockFetch(routes);
  const result = await followChain(PROD, fetchImpl, policyFor(PROD));
  assert.equal(result.error_class, "MAX_HOPS");
  assert.ok(result.redirect_chain.includes(`MAX_HOPS(${MAX_REDIRECTS})`));
  assert.ok(!result.redirect_chain.includes("LOOP:"));
  assert.equal(calls.length, MAX_REDIRECTS + 1, "stops after max redirects");
});

test("explicitly approved hosts extend the allowlist via buildRedirectPolicy", async () => {
  const policy = buildRedirectPolicy(PROD, undefined, ["status.hostdebitmedia.com"]);
  assert.ok(policy.allowedHosts.has("status.hostdebitmedia.com"));
  assert.ok(policy.allowedHosts.has("hostdebitmedia.com"));
  assert.ok(policy.allowedHosts.has("www.hostdebitmedia.com"));
  assert.equal(policy.maxRedirects, MAX_REDIRECTS);
  const { fetchImpl, calls } = mockFetch(new Map([
    [PROD, stubResponse(301, { location: "https://status.hostdebitmedia.com/incident" })],
    ["https://status.hostdebitmedia.com/incident", stubResponse(200, { "content-type": "text/plain" }, "ok")],
  ]));
  const result = await followChain(PROD, fetchImpl, policy);
  assert.equal(result.error_class, "NONE");
  assert.equal(calls.length, 2);
});

test("HTTP error statuses are classified, non-HTML bodies skip canonical extraction", async () => {
  const { fetchImpl } = mockFetch(new Map([
    [PROD, stubResponse(404, { "content-type": "application/json" }, '{"error":"not found"}')],
  ]));
  const result = await followChain(PROD, fetchImpl, policyFor(PROD));
  assert.equal(result.status, "404");
  assert.equal(result.error_class, "HTTP_4XX");
  assert.equal(result.canonical, "");
});
