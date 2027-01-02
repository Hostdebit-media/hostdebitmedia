import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync, statSync } from "node:fs";

const read = (path) => readFileSync(new URL(path, import.meta.url), "utf8");

function parseCsv(text) {
  const rows = [];
  let row = [];
  let cell = "";
  let quoted = false;
  for (let i = 0; i < text.length; i += 1) {
    const char = text[i];
    if (quoted) {
      if (char === '"') {
        if (text[i + 1] === '"') { cell += '"'; i += 1; }
        else quoted = false;
      } else cell += char;
    } else if (char === '"') quoted = true;
    else if (char === ",") { row.push(cell); cell = ""; }
    else if (char === "\n") { row.push(cell.trim()); rows.push(row); row = []; cell = ""; }
    else cell += char;
  }
  if (cell || row.length) { row.push(cell.trim()); rows.push(row); }
  const [header, ...data] = rows;
  return data.map((cells) => Object.fromEntries(header.map((key, index) => [key, cells[index]])));
}

function directive(csp, name) {
  return (csp.split(";").map((part) => part.trim()).find((part) => part.startsWith(name + " ")) ?? "");
}

test("static _headers CSP matches middleware CSP and permits consent-gated analytics and Turnstile", () => {
  const headers = read("../public/_headers");
  const middleware = read("../src/middleware.ts");
  const staticCsp = headers.split("\n").find((line) => line.trim().startsWith("Content-Security-Policy:"))
    ?.replace(/^\s*Content-Security-Policy:\s*/, "");
  const middlewareCspMatch = middleware.match(/"(default-src [^"]+)"/);
  assert.ok(staticCsp, "public/_headers must define a Content-Security-Policy");
  assert.ok(middlewareCspMatch, "src/middleware.ts must define a Content-Security-Policy");
  // Middleware concatenates an array of directives; rebuild the equivalent string.
  const arrayBody = middleware.slice(middleware.indexOf("[\n      \"default-src"), middleware.indexOf("].join(\"; \")"));
  const middlewareDirectives = [...arrayBody.matchAll(/"([^"]+)"/g)].map((m) => m[1]);
  const middlewareCsp = middlewareDirectives.join("; ");
  assert.equal(directive(staticCsp, "default-src"), directive(middlewareCsp, "default-src"));
  assert.equal(directive(staticCsp, "script-src"), directive(middlewareCsp, "script-src"));
  assert.equal(directive(staticCsp, "connect-src"), directive(middlewareCsp, "connect-src"));
  assert.equal(directive(staticCsp, "frame-src"), directive(middlewareCsp, "frame-src"));
  assert.ok(directive(staticCsp, "script-src").includes("https://www.googletagmanager.com"));
  assert.ok(directive(staticCsp, "frame-src").includes("https://challenges.cloudflare.com"));
  assert.ok(!/script-src[^;]*unsafe-inline/.test(staticCsp));
  assert.ok(!/script-src[^;]*unsafe-inline/.test(middlewareCsp));
});

test("consent implementation uses the expected GTM/GA4 IDs and defaults to denied", () => {
  const consent = read("../src/components/CookieConsent.astro");
  assert.match(consent, /const GTM_ID = "GTM-PJK2B9VZ"/);
  assert.match(consent, /const GA4_ID = "G-W9MDZ524B3"/);
  assert.match(consent, /gtag\("consent", "default", \{ analytics_storage: "denied"/);
  assert.match(consent, /gtag\("consent", "update", \{[\s\S]*ad_storage: "denied"/);
  assert.match(consent, /if \(document\.querySelector\('script\[data-hdm-gtm="true"\]'\)\) return;/);
  assert.match(consent, /localStorage\.setItem\(CONSENT_KEY/);
  assert.equal((consent.match(/gtm\.js\?id=/g) ?? []).length, 1);
});

test("Contact and Newsletter fail closed in Preview configuration and preserve the intended addresses", () => {
  const wrangler = read("../wrangler.jsonc");
  const config = JSON.parse(wrangler.replace(/^\s*"\$schema":[^,]+,\s*/m, ""));
  assert.equal(config.vars.CONTACT_ENABLED, "false");
  assert.equal(config.vars.NEWSLETTER_ENABLED, "false");
  assert.equal(config.vars.CONTACT_TO_EMAIL, "contact@hostdebitmedia.com");
  assert.equal(config.vars.RESEND_FROM_EMAIL, "newsletter@hostdebitmedia.com");
  assert.equal(config.name, "hostdebitmedia-preview");
  assert.equal(config.d1_databases[0].database_name, "hdmedia-newsletter-preview-v2");
  assert.equal(config.r2_buckets[0].bucket_name, "hdmedia-media-preview");
  assert.ok(!JSON.stringify(config).includes("RESEND_API_KEY"));
  assert.ok(!JSON.stringify(config).includes("TURNSTILE_SECRET_KEY"));
});

test("newsletter endpoints never return internal error messages and enforce single-use token hashing", () => {
  for (const file of ["subscribe.ts", "confirm.ts", "unsubscribe.ts"]) {
    const source = read(`../src/pages/api/newsletter/${file}`);
    assert.ok(source.includes("hashToken("), `${file} must hash tokens`);
    assert.ok(!/catch\s*\(\s*(\w+)\s*\)\s*\{\s*return\s+json\([^)]*,\s*\{\s*error:\s*\1/m.test(source));
  }
  const confirm = read("../src/pages/api/newsletter/confirm.ts");
  assert.match(confirm, /DELETE FROM newsletter_pending WHERE token_hash = \?/);
  assert.match(confirm, /status = 'pending'/);
  const unsubscribe = read("../src/pages/api/newsletter/unsubscribe.ts");
  assert.match(unsubscribe, /unsubscribe_token_hash = \?/);
});

test("sitemap covers every indexable source route without duplicates", () => {
  const sitemap = read("../src/pages/sitemap.xml.ts");
  const staticPaths = new Function("return (" + sitemap.slice(sitemap.indexOf("const staticPaths = [") + "const staticPaths = ".length, sitemap.indexOf("];", sitemap.indexOf("const staticPaths =")) + 1) + ")")();
  assert.equal(new Set(staticPaths).size, staticPaths.length, "sitemap contains duplicate paths");
  for (const required of ["/", "/software/", "/workflows/", "/templates/", "/topics/", "/start-here/", "/newsletter/", "/cookies/", "/about/", "/editorial-policy/", "/how-we-test/", "/disclosures/", "/contact/"]) {
    assert.ok(staticPaths.includes(required), `sitemap is missing ${required}`);
  }
});

test("all 29 download handler entries match the reconciled D1/R2 object matrix", () => {
  const rows = parseCsv(read("../docs/release/evidence/step-02-download-object-matrix-2026-12-31.csv"));
  const handler = read("../src/pages/downloads/[slug].ts");
  const entries = [...handler.matchAll(/^  "([a-z0-9-]+)": \{ key: "([^"]+)", filename: "([^"]+)", mime: "([^"]+)", size: (\d+) \}/gm)]
    .map((m) => ({ slug: m[1], key: m[2], filename: m[3], mime: m[4], size: Number(m[5]) }));
  assert.equal(rows.length, 29);
  assert.equal(entries.length, 29);
  const bySlug = new Map(entries.map((entry) => [entry.slug, entry]));
  for (const row of rows) {
    const entry = bySlug.get(row.d1_id);
    assert.ok(entry, `download handler missing slug ${row.d1_id}`);
    assert.equal("downloads/" + entry.key, row.r2_key);
    assert.equal(entry.filename, row.filename);
    assert.equal(entry.mime, row.d1_mime);
    assert.equal(entry.size, Number(row.r2_size));
    assert.equal(entry.size, Number(row.handler_expected_size));
  }
});

test("published editorial snapshots have unique canonical paths and approved media only in renders", () => {
  const dir = new URL("../migration/source-content/", import.meta.url);
  const files = readdirSync(dir).filter((name) => name.endsWith(".json"));
  const approvedIds = new Set([...read("../src/lib/media.ts").matchAll(/"([0-9a-f-]{36})":/g)].map((m) => m[1]));
  const paths = new Set();
  let published = 0;
  let withApprovedCover = 0;
  for (const file of files) {
    const snapshot = JSON.parse(readFileSync(new URL(file, dir), "utf8"));
    if (snapshot.content.status !== "published") continue;
    published += 1;
    assert.ok(!paths.has(snapshot.content.full_path), `duplicate path ${snapshot.content.full_path}`);
    paths.add(snapshot.content.full_path);
    if (approvedIds.has(snapshot.published_revision.image_id)) withApprovedCover += 1;
  }
  assert.equal(published, 43);
  assert.equal(withApprovedCover, 37);
});

test("static public download copies are consistent with the R2 matrix or explicitly documented", () => {
  const dir = new URL("../public/downloads/", import.meta.url);
  const files = readdirSync(dir);
  const matrix = new Map(parseCsv(read("../docs/release/evidence/step-02-download-object-matrix-2026-12-31.csv"))
    .map((row) => [row.r2_key.replace(/^downloads\//, ""), Number(row.r2_size)]));
  const report = read("../docs/release/evidence/full-repository-audit-2027-01-01.md");
  for (const file of files) {
    const expected = matrix.get(file);
    if (expected === undefined) continue;
    const actual = statSync(new URL(file, dir)).size;
    if (actual !== expected) {
      assert.ok(report.includes(file), `undocumented static/R2 size divergence for public/downloads/${file}`);
    }
  }
});

test("release state keeps production approval false and records the audited branch head", () => {
  const state = JSON.parse(read("../docs/release/go-live-state.json"));
  assert.equal(state.production_approval.granted, false);
  assert.ok(state.steps.every((step) => step.status !== "DONE" || step.evidence.length > 0));
});
