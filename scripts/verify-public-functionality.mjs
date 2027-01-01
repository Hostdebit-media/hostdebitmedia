const base = process.env.PREVIEW_URL || "https://hostdebitmedia-preview.hdmd.workers.dev";
const failures = [];

async function checkPage(path, expected, forbidden = []) {
  const response = await fetch(new URL(path, base));
  const html = await response.text();
  const missing = expected.filter(value => !html.toLowerCase().includes(value.toLowerCase()));
  const presentForbidden = forbidden.filter(value => html.toLowerCase().includes(value.toLowerCase()));
  const result = { path, status: response.status, missing, forbidden: presentForbidden };
  console.log(JSON.stringify(result));
  if (response.status !== 200 || missing.length || presentForbidden.length) failures.push(result);
  return html;
}

const home = await checkPage("/", ["Hostdebit Media — The Agency Field Guide", "Follow the RSS feed"], ["Explore the newsletter ↗"]);
const contact = await checkPage("/contact/", ["mailto:contact@hostdebitmedia.com", "Editorial corrections"]);
const contactFormVisible = /<form\\b[^>]*action=["']\\/api\\/contact["']/i.test(contact);
if (contactFormVisible) {
  const requiredContactFields = ['name="name"', 'name="email"', 'name="subject"', 'name="message"', 'cf-turnstile'];
  const missingContactFields = requiredContactFields.filter(value => !contact.toLowerCase().includes(value.toLowerCase()));
  if (missingContactFields.length) failures.push({ path: "/contact/", error: "Configured contact form is missing required fields or Turnstile.", missing: missingContactFields });
} else if (!contact.includes("Contact form temporarily unavailable")) {
  failures.push({ path: "/contact/", error: "Contact must show either the fully protected form or the fail-closed unavailable state." });
}
await checkPage("/start-here/", ["Better systems. Better client work.", "Agency Operations Toolkit", "Get the newsletter"], ["Follow the RSS feed"]);
await checkPage("/software/", ["Software comparisons for small agencies."]);
await checkPage("/workflows/", ["Agency workflows for better client work."]);
await checkPage("/templates/", ["Templates and useful resources"]);
const newsletter = await checkPage("/newsletter/", ["Subscriptions are not open", "No subscription form is active"]);
await checkPage("/newsletter/privacy/", ["not currently open", "does not collect email addresses for newsletter subscriptions"], ["Resend", "24 hours", "you subscribe to our newsletter"]);
await checkPage("/advertise/", ["Not open yet", "not currently available"]);
const search = await checkPage("/search/", ["site-search", "search-data", "Search guides and resources"]);
if (!/src=["']\/search\.js["']/.test(search)) failures.push({path:"/search/",error:"External same-origin search script is not referenced"});
const searchScriptResponse = await fetch(new URL("/search.js", base));
const searchScript = await searchScriptResponse.text();
if (searchScriptResponse.status !== 200 || !searchScript.includes('input.addEventListener("input", render)')) {
  failures.push({path:"/search.js",status:searchScriptResponse.status,error:"External search script is missing or not functional"});
}
if (/<form\b/i.test(newsletter)) failures.push({path:"/newsletter/",error:"Newsletter form must remain disabled until a provider and consent flow are ready"});
if (/href=["']\/newsletter\/["']/i.test(newsletter)) failures.push({path:"/newsletter/",error:"Inactive newsletter signup route must not be linked as a subscription CTA"});

// Preview must be excluded both by robots.txt and page-level robots metadata.
const robotsResponse = await fetch(new URL("/robots.txt", base));
const robotsBody = await robotsResponse.text();
const robotsResult = {
  path: "/robots.txt",
  status: robotsResponse.status,
  disallowAll: /User-agent:\s*\*\s*Disallow:\s*\//i.test(robotsBody),
  hasProductionSitemap: /Sitemap:\s*https:\/\/hostdebitmedia\.com\/sitemap\.xml/i.test(robotsBody),
};
console.log(JSON.stringify(robotsResult));
if (robotsResponse.status !== 200 || !robotsResult.disallowAll || robotsResult.hasProductionSitemap) failures.push(robotsResult);

// Sitemap and RSS must be valid XML and expose migrated public content.
const [sitemapResponse, rssResponse] = await Promise.all([
  fetch(new URL("/sitemap.xml", base)),
  fetch(new URL("/rss.xml", base)),
]);
const [sitemapXml, rssXml] = await Promise.all([sitemapResponse.text(), rssResponse.text()]);
const sitemapUrls = [...sitemapXml.matchAll(/<loc>\s*([^<]+)\s*<\/loc>/gi)].map(match => match[1].trim());
const rssItems = [...rssXml.matchAll(/<item>\s*([\s\S]*?)\s*<\/item>/g)];
const seoResult = {
  sitemapStatus: sitemapResponse.status,
  sitemapXml: /^<\?xml[\s\S]*<urlset\b/i.test(sitemapXml),
  sitemapCount: sitemapUrls.length,
  sitemapUsesCanonicalHost: sitemapUrls.every(url => {
    try { return new URL(url).origin === "https://hostdebitmedia.com"; } catch { return false; }
  }),
  rssStatus: rssResponse.status,
  rssXml: /^<\?xml[\s\S]*<rss\b/i.test(rssXml),
  rssItemCount: rssItems.length,
  rssHasChannelTitle: /<title>Hostdebit Media<\/title>/.test(rssXml),
};
console.log(JSON.stringify(seoResult));

// Test each production sitemap URL against the corresponding path on Preview.
// This deliberately avoids requesting the live production host from CI.
const previewBase = new URL(base);
const sitemapChecks = await Promise.all(sitemapUrls.map(async (url) => {
  try {
    const productionUrl = new URL(url);
    if (productionUrl.origin !== "https://hostdebitmedia.com") {
      return { url, error: "Unexpected sitemap hostname", actualOrigin: productionUrl.origin };
    }
    const previewUrl = new URL(productionUrl.pathname + productionUrl.search, previewBase);
    const response = await fetch(previewUrl);
    const html = response.headers.get("content-type")?.includes("text/html") ? await response.text() : "";
    const linkTags = [...html.matchAll(/<link\b[^>]*>/gi)].map(match => match[0]);
    const canonicalTag = linkTags.find(tag => /\brel=["']canonical["']/i.test(tag));
    const canonical = canonicalTag?.match(/\bhref=["']([^"']+)["']/i)?.[1] || null;
    const metaTags = [...html.matchAll(/<meta\b[^>]*>/gi)].map(match => match[0]);
    const robotsTag = metaTags.find(tag => /\bname=["']robots["']/i.test(tag));
    const robots = robotsTag?.match(/\bcontent=["']([^"']+)["']/i)?.[1] || "";
    return { url, previewUrl: previewUrl.toString(), status: response.status, canonical, robots };
  } catch (error) {
    return { url, error: String(error) };
  }
}));
// Preview intentionally applies PUBLIC_ROBOTS=noindex,nofollow to every page.
const sitemapFailures = sitemapChecks.filter(item =>
  item.status !== 200 || item.canonical !== item.url || !/noindex/i.test(item.robots) || item.error
);
console.log(JSON.stringify({ sitemapDestinationCount: sitemapChecks.length, sitemapDestinationFailures: sitemapFailures }));
if (sitemapFailures.length) failures.push({ sitemapDestinationFailures: sitemapFailures });

if (seoResult.sitemapStatus !== 200 || !seoResult.sitemapXml || !seoResult.sitemapCount || !seoResult.sitemapUsesCanonicalHost ||
    seoResult.rssStatus !== 200 || !seoResult.rssXml || !seoResult.rssItemCount || !seoResult.rssHasChannelTitle) {
  failures.push({ seoResult });
}

// Check security headers on both prerendered static assets and Worker-rendered responses.
for (const path of ["/", "/start-here/", "/search/", "/search.js", "/downloads/agency-operations-toolkit-v2/"]) {
  const response = await fetch(new URL(path, base));
  const headers = response.headers;
  const csp = headers.get("content-security-policy") || "";
  const security = {
    path,
    status: response.status,
    nosniff: headers.get("x-content-type-options") === "nosniff",
    frameOptions: headers.get("x-frame-options") === "DENY",
    referrerPolicy: headers.get("referrer-policy") === "strict-origin-when-cross-origin",
    permissionsPolicy: headers.get("permissions-policy") === "camera=(), microphone=(), geolocation=()",
    hsts: /max-age=31536000/.test(headers.get("strict-transport-security") || ""),
    csp: ["default-src 'self'", "object-src 'none'", "frame-ancestors 'none'"].every(value => csp.includes(value)),
    scriptNoInline: /script-src 'self'/.test(csp) && !/script-src[^;]*unsafe-inline/.test(csp),
    turnstileCsp: csp.includes("https://challenges.cloudflare.com") && /frame-src[^;]*challenges\.cloudflare\.com/.test(csp),
  };
  console.log(JSON.stringify(security));
  if (response.status !== 200 || !security.nosniff || !security.frameOptions || !security.referrerPolicy ||
      !security.permissionsPolicy || !security.hsts || !security.csp || !security.scriptNoInline || !security.turnstileCsp) failures.push({ security });
}

// Preserve the two redirects present in the historical production D1 inventory.
for (const [path, destination] of [["/favicon.ico", "/favicon.svg"], ["/feed/", "/rss.xml"]]) {
  const response = await fetch(new URL(path, base), { redirect: "manual" });
  const result = { path, status: response.status, location: response.headers.get("location"), expectedLocation: destination };
  console.log(JSON.stringify(result));
  if (response.status !== 301 || result.location !== destination) failures.push(result);
}
const faviconResponse = await fetch(new URL("/favicon.svg", base));
const faviconBody = await faviconResponse.text();
if (faviconResponse.status !== 200 || !faviconBody.includes("<svg")) {
  failures.push({ path: "/favicon.svg", status: faviconResponse.status, validSvg: faviconBody.includes("<svg") });
}

for (const path of ["/admin/", "/admin", "/login/", "/dashboard/", "/api/admin", "/api/auth/login", "/api/auth/session"]) {
  const response = await fetch(new URL(path, base), { redirect: "manual" });
  const result = { path, expected: 404, actual: response.status };
  console.log(JSON.stringify(result));
  if (response.status !== 404) failures.push(result);
}

// Contact is restored but fail-closed: GET is method-rejected and an invalid
// POST must be rejected (400) or remain unavailable (503) when Preview is unconfigured.
for (const method of ["GET", "POST"]) {
  const response = await fetch(new URL("/api/contact", base), {
    method,
    headers: method === "POST" ? { "Content-Type": "application/json" } : undefined,
    body: method === "POST" ? JSON.stringify({ test: true }) : undefined
  });
  const type = response.headers.get("content-type") || "";
  const body = await response.json().catch(() => null);
  const result = { path: "/api/contact", method, status: response.status, contentType: type, json: body };
  console.log(JSON.stringify(result));
  const acceptedStatuses = method === "GET" ? [405] : [400, 503];
  if (!acceptedStatuses.includes(response.status) || !type.includes("application/json") || !body?.error) failures.push(result);
}

// Newsletter and partnership APIs remain retired until their separate restoration work.
for (const path of ["/api/newsletter/subscribe", "/api/newsletter/confirm", "/api/partnerships"]) {
  for (const method of ["GET", "POST"]) {
    const response = await fetch(new URL(path, base), {
      method,
      headers: method === "POST" ? { "Content-Type": "application/json" } : undefined,
      body: method === "POST" ? JSON.stringify({ test: true }) : undefined
    });
    const type = response.headers.get("content-type") || "";
    const body = await response.json().catch(() => null);
    const result = { path, method, status: response.status, contentType: type, json: body };
    console.log(JSON.stringify(result));
    if (response.status !== 410 || !type.includes("application/json") || !body?.error) failures.push(result);
  }
}

console.log(JSON.stringify({ publicFunctionalityChecks: 5, retiredApiChecks: 6, failures: failures.length, details: failures }));
if (failures.length) process.exitCode = 1;
