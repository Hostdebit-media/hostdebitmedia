// verify-preview-contracts.mjs — suite par contrat Astro 7.4.14 (Phases 6.3–6.5)
// Protections historiques pertinentes préservées; 503≠410 justifié (RFC 9110 + intention du code).
// Contrats ratifiés par l'utilisateur (Phase 6.5, décision D8–D10):
//   405 = méthode non autorisée · 503 = désactivé temporairement (fail-closed) · 410 = retiré définitivement.
// D7 ratifié (Phase 6.5): la privacy cite Resend comme fournisseur PRÉVU du parcours activable,
//   avec l'état désactivé explicite — la suite asserte cette formulation conditionnée.
// Modes:
//   défaut        = cible Preview déployée (https://*.workers.dev, build PUBLIC_ROBOTS, R2 peuplé)
//   SUITE_MODE=ci-local = cible wrangler dev local (http, R2 local vide, build sans PUBLIC_ROBOTS)
const base = process.env.PREVIEW_URL || "https://hostdebitmedia-preview.hdmd.workers.dev";
const isLocal = process.env.SUITE_MODE === "ci-local";
const isWorkersDev = new URL(base).hostname.endsWith(".workers.dev");
const failures = [];
const log = (o) => console.log(JSON.stringify(o));

// Attente de disponibilité (utile derrière `wrangler dev &` en CI)
let ready = false;
for (let i = 0; i < 30 && !ready; i++) {
  try { const r = await fetch(new URL("/favicon.svg", base)); if (r.status < 500) ready = true; }
  catch { await new Promise(r => setTimeout(r, 1000)); }
}
if (!ready) { console.error(JSON.stringify({ error: "target unreachable", base })); process.exit(2); }

async function page(path, expected = [], forbidden = []) {
  const response = await fetch(new URL(path, base));
  const html = await response.text();
  const missing = expected.filter(v => !html.toLowerCase().includes(v.toLowerCase()));
  const presentForbidden = forbidden.filter(v => html.toLowerCase().includes(v.toLowerCase()));
  const result = { path, status: response.status, missing, forbidden: presentForbidden };
  log(result);
  if (response.status !== 200 || missing.length || presentForbidden.length) failures.push(result);
  return html;
}

// 1-2. Homepage, header/footer (contrat candidat — pas de chaîne d'une autre lignée)
await page("/", [
  "Software &amp; Workflows for Small Agencies | Hostdebit Media",
  "THE AGENCY FIELD GUIDE",
  "RSS feed",
], ["Explore the newsletter"]);

// 3-4. Institutionnelles + contact fail-closed
await page("/contact/", ["Contact form temporarily unavailable", "mailto:contact@hostdebitmedia.com"]);
await page("/start-here/", ["Better systems. Better client work.", "Agency Operations Toolkit", "Get the newsletter"], ["Follow the RSS feed"]);
await page("/about/", []);
await page("/editorial-policy/", []);
await page("/how-we-test/", []);
await page("/disclosures/", []);

// 5. Newsletter désactivée — COMPORTEMENT (pas de copy fragile)
const newsletter = await page("/newsletter/", ["The Hostdebitmedia newsletter.", "Subscribing is optional"]);
if (/<form\b/i.test(newsletter)) failures.push({ path: "/newsletter/", error: "form rendered while disabled" });
if (/href=["']\/newsletter\/["']/i.test(newsletter)) failures.push({ path: "/newsletter/", error: "newsletter self-link CTA" });

// 6. Privacy + cookies — D7 RATIFIÉ: mention Resend conditionnée à l'état désactivé
await page("/newsletter/privacy/", [
  "Information collected",
  "Service providers and retention",
  "Your choices and contact",
  "Resend",
  "currently disabled",
]);
await page("/cookies/", []);

// Recherche
const search = await page("/search/", ["site-search", "search-data", "Search guides and resources"]);
if (!/src=["']\/search\.js["']/.test(search)) failures.push({ path: "/search/", error: "External same-origin search script is not referenced" });
const searchScriptResponse = await fetch(new URL("/search.js", base));
const searchScript = await searchScriptResponse.text();
if (searchScriptResponse.status !== 200 || !searchScript.includes('input.addEventListener("input", render)')) {
  failures.push({ path: "/search.js", status: searchScriptResponse.status, error: "External search script is missing or not functional" });
}

// 7. robots.txt — contrat scoping par hostname (les DEUX variantes sont des contrats)
const robotsResponse = await fetch(new URL("/robots.txt", base));
const robotsBody = await robotsResponse.text();
const robotsResult = { path: "/robots.txt", status: robotsResponse.status, variant: null };
if (/User-agent:\s*\*\s*Disallow:\s*\/\s*$/i.test(robotsBody)) robotsResult.variant = "preview-disallow";
if (/Allow:\s*\/[\s\S]*Sitemap:\s*https:\/\/hostdebitmedia\.com\/sitemap\.xml/i.test(robotsBody)) robotsResult.variant = "production-allow";
log(robotsResult);
const expectedVariant = isWorkersDev ? "preview-disallow" : "production-allow";
if (robotsResponse.status !== 200 || robotsResult.variant !== expectedVariant) failures.push({ ...robotsResult, expectedVariant });

// 8. Sitemap/RSS/canonicals — bloc historique verbatim
const [sitemapResponse, rssResponse] = await Promise.all([
  fetch(new URL("/sitemap.xml", base)),
  fetch(new URL("/rss.xml", base)),
]);
const [sitemapXml, rssXml] = await Promise.all([sitemapResponse.text(), rssResponse.text()]);
const sitemapUrls = [...sitemapXml.matchAll(/<loc>\s*([^<]+)\s*<\/loc>/gi)].map(m => m[1].trim());
const rssItems = [...rssXml.matchAll(/<item>\s*([\s\S]*?)\s*<\/item>/g)];
const seoResult = {
  sitemapStatus: sitemapResponse.status,
  sitemapXml: /^<\?xml[\s\S]*<urlset\b/i.test(sitemapXml),
  sitemapCount: sitemapUrls.length,
  sitemapUsesCanonicalHost: sitemapUrls.every(u => { try { return new URL(u).origin === "https://hostdebitmedia.com"; } catch { return false; } }),
  rssStatus: rssResponse.status,
  rssXml: /^<\?xml[\s\S]*<rss\b/i.test(rssXml),
  rssItemCount: rssItems.length,
  rssHasChannelTitle: /<title>Hostdebit Media<\/title>/.test(rssXml),
};
log(seoResult);
if (seoResult.sitemapStatus !== 200 || !seoResult.sitemapXml || !seoResult.sitemapCount || !seoResult.sitemapUsesCanonicalHost ||
    seoResult.rssStatus !== 200 || !seoResult.rssXml || !seoResult.rssItemCount || !seoResult.rssHasChannelTitle) failures.push({ seoResult });

const previewBase = new URL(base);
const sitemapChecks = await Promise.all(sitemapUrls.map(async (url) => {
  try {
    const productionUrl = new URL(url);
    if (productionUrl.origin !== "https://hostdebitmedia.com") return { url, error: "Unexpected sitemap hostname" };
    const previewUrl = new URL(productionUrl.pathname + productionUrl.search, previewBase);
    const response = await fetch(previewUrl);
    const html = response.headers.get("content-type")?.includes("text/html") ? await response.text() : "";
    const canonicalTag = [...html.matchAll(/<link\b[^>]*>/gi)].map(m => m[0]).find(t => /\brel=["']canonical["']/i.test(t));
    const canonical = canonicalTag?.match(/\bhref=["']([^"']+)["']/i)?.[1] || null;
    const robotsTag = [...html.matchAll(/<meta\b[^>]*>/gi)].map(m => m[0]).find(t => /\bname=["']robots["']/i.test(t));
    const robots = robotsTag?.match(/\bcontent=["']([^"']+)["']/i)?.[1] || "";
    return { url, status: response.status, canonical, robots };
  } catch (error) { return { url, error: String(error) }; }
}));
const sitemapFailures = sitemapChecks.filter(i =>
  i.status !== 200 || i.canonical !== i.url || i.error ||
  (!isLocal && !/noindex/i.test(i.robots))   // assertion noindex: Preview déployé uniquement
);
log({ sitemapDestinationCount: sitemapChecks.length, sitemapDestinationFailures: sitemapFailures });
if (sitemapFailures.length) failures.push({ sitemapDestinationFailures: sitemapFailures });

// 11. Security headers — bloc historique verbatim (HSTS requiert https → conditionné)
for (const path of ["/", "/start-here/", "/search/", "/search.js", "/downloads/agency-operations-toolkit-v2/"]) {
  const response = await fetch(new URL(path, base));
  const headers = response.headers;
  const csp = headers.get("content-security-policy") || "";
  const security = {
    path, status: response.status,
    nosniff: headers.get("x-content-type-options") === "nosniff",
    frameOptions: headers.get("x-frame-options") === "DENY",
    referrerPolicy: headers.get("referrer-policy") === "strict-origin-when-cross-origin",
    permissionsPolicy: headers.get("permissions-policy") === "camera=(), microphone=(), geolocation=()",
    hsts: /max-age=31536000/.test(headers.get("strict-transport-security") || ""),
    csp: ["default-src 'self'", "object-src 'none'", "frame-ancestors 'none'"].every(v => csp.includes(v)),
    scriptNoInline: /script-src 'self'/.test(csp) && !/script-src[^;]*unsafe-inline/.test(csp),
    turnstileCsp: csp.includes("https://challenges.cloudflare.com") && /frame-src[^;]*challenges\.cloudflare\.com/.test(csp),
  };
  log(security);
  const statusOk = isLocal ? [200, 404, 503].includes(response.status) : response.status === 200; // local: R2 vide → 404/503 documenté
  const hstsOk = isLocal ? true : security.hsts;
  if (!statusOk || !security.nosniff || !security.frameOptions || !security.referrerPolicy ||
      !security.permissionsPolicy || !hstsOk || !security.csp || !security.scriptNoInline || !security.turnstileCsp) failures.push({ security });
}

// 9. Redirects 301 — verbatim
for (const [path, destination] of [["/favicon.ico", "/favicon.svg"], ["/feed/", "/rss.xml"]]) {
  const response = await fetch(new URL(path, base), { redirect: "manual" });
  const result = { path, status: response.status, location: response.headers.get("location"), expectedLocation: destination };
  log(result);
  if (response.status !== 301 || result.location !== destination) failures.push(result);
}
const faviconResponse = await fetch(new URL("/favicon.svg", base));
const faviconBody = await faviconResponse.text();
if (faviconResponse.status !== 200 || !faviconBody.includes("<svg")) failures.push({ path: "/favicon.svg", status: faviconResponse.status });

// Routes retirées → 404 strict — verbatim
for (const path of ["/admin/", "/admin", "/login/", "/dashboard/", "/api/admin", "/api/auth/login", "/api/auth/session"]) {
  const response = await fetch(new URL(path, base), { redirect: "manual" });
  const result = { path, expected: 404, actual: response.status };
  log(result);
  if (response.status !== 404) failures.push(result);
}

// 10. Endpoints API — CONTRATS RATIFIÉS (404/405/410/503 strictement distingués)
async function expectJson(path, method, statuses, body) {
  const response = await fetch(new URL(path, base), {
    method, headers: body ? { "Content-Type": "application/json" } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  });
  const type = response.headers.get("content-type") || "";
  const json = await response.json().catch(() => null);
  const result = { path, method, status: response.status, contentType: type, ok: statuses.includes(response.status) && type.includes("application/json") && !!json?.error };
  log(result);
  if (!result.ok) failures.push(result);
}
async function expectHtml(path, method, statuses) {
  const response = await fetch(new URL(path, base), {
    method, headers: method === "POST" ? { "Content-Type": "application/json" } : undefined,
    body: method === "POST" ? JSON.stringify({ test: true }) : undefined,
  });
  const type = response.headers.get("content-type") || "";
  const result = { path, method, status: response.status, contentType: type, ok: statuses.includes(response.status) && type.includes("text/html") };
  log(result);
  if (!result.ok) failures.push(result);
}
await expectJson("/api/contact", "GET", [405]);
await expectJson("/api/contact", "POST", [400, 503], { test: true });
await expectJson("/api/partnerships", "GET", [410]);
await expectJson("/api/partnerships", "POST", [410], { test: true });
await expectJson("/api/newsletter/subscribe", "GET", [405]);
await expectJson("/api/newsletter/subscribe", "POST", [503], { test: true }); // 503 = disabled-until-enabled (D8–D10 ratifié)
await expectHtml("/api/newsletter/confirm", "GET", [503]);
await expectHtml("/api/newsletter/confirm", "POST", [503]);
await expectHtml("/api/newsletter/unsubscribe", "GET", [503]);
await expectHtml("/api/newsletter/unsubscribe", "POST", [503]);

log({ contractSuiteComplete: true, mode: isLocal ? "ci-local" : "preview", failures: failures.length, details: failures });
if (failures.length) process.exitCode = 1;
