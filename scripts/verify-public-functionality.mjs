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

await checkPage("/contact/", ["mailto:contact@hostdebitmedia.com", "Editorial corrections"]);
await checkPage("/start-here/", ["Better systems. Better client work.", "Agency Operations Toolkit", "Follow the RSS feed"], ["Get the newsletter"]);
await checkPage("/software/", ["Software comparisons for small agencies."]);
await checkPage("/workflows/", ["Agency workflows for better client work."]);
await checkPage("/templates/", ["Templates and useful resources"]);
const newsletter = await checkPage("/newsletter/", ["Subscriptions are not open", "No subscription form is active"]);
const privacy = await checkPage("/newsletter/privacy/", ["not currently open", "does not collect email addresses for newsletter subscriptions"], ["Resend", "24 hours", "you subscribe to our newsletter"]);
await checkPage("/advertise/", ["Not open yet", "not currently available"]);
const search = await checkPage("/search/", ["site-search", "searchItems", "Search guides and resources"]);
if (!/addEventListener\(["']input["']/.test(search)) failures.push({path:"/search/",error:"Client-side search input handler not found"});
if (/<form\b/i.test(newsletter)) failures.push({path:"/newsletter/",error:"Newsletter form must remain disabled until a provider and consent flow are ready"});
if (/href=["\']\/newsletter\/["\']/i.test(newsletter)) failures.push({path:"/newsletter/",error:"Inactive newsletter signup route must not be linked as a subscription CTA"});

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

// Sitemap and RSS must be valid XML and expose the migrated public content.
const [sitemapResponse, rssResponse] = await Promise.all([
  fetch(new URL("/sitemap.xml", base)),
  fetch(new URL("/rss.xml", base)),
]);
const [sitemapXml, rssXml] = await Promise.all([sitemapResponse.text(), rssResponse.text()]);
const sitemapUrls = [...sitemapXml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(match => match[1]);
const rssItems = [...rssXml.matchAll(/<item>\s*([\s\S]*?)\s*<\/item>/g)];
const seoResult = {
  sitemapStatus: sitemapResponse.status,
  sitemapXml: /^<\?xml[\s\S]*<urlset\b/i.test(sitemapXml),
  sitemapCount: sitemapUrls.length,
  sitemapUsesCanonicalHost: sitemapUrls.every(url => url.startsWith("https://hostdebitmedia.com/")),
  rssStatus: rssResponse.status,
  rssXml: /^<\?xml[\s\S]*<rss\b/i.test(rssXml),
  rssItemCount: rssItems.length,
  rssHasChannelTitle: /<title>Hostdebit Media<\/title>/.test(rssXml),
};
console.log(JSON.stringify(seoResult));

// Every sitemap URL must resolve directly and declare itself as canonical.
const sitemapChecks = await Promise.all(sitemapUrls.map(async (url) => {
  try {
    const response = await fetch(url, { redirect: "manual" });
    const html = response.headers.get("content-type")?.includes("text/html") ? await response.text() : "";
    const canonical = html.match(/<link\\s+rel=["']canonical["']\\s+href=["']([^"']+)["']/i)?.[1] || null;
    const robots = html.match(/<meta\\s+name=["']robots["']\\s+content=["']([^"']+)["']/i)?.[1] || "";
    return { url, status: response.status, canonical, robots };
  } catch (error) {
    return { url, error: String(error) };
  }
}));
const sitemapFailures = sitemapChecks.filter(item =>
  item.status !== 200 || item.canonical !== item.url || /noindex/i.test(item.robots) || item.error
);
console.log(JSON.stringify({ sitemapDestinationCount: sitemapChecks.length, sitemapDestinationFailures: sitemapFailures }));
if (sitemapFailures.length) failures.push({ sitemapDestinationFailures: sitemapFailures });

// Verify baseline security headers on representative public routes.
for (const path of ["/", "/start-here/", "/search/", "/downloads/agency-operations-toolkit-v2/"]) {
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
  };
  console.log(JSON.stringify(security));
  if (response.status !== 200 || !security.nosniff || !security.frameOptions || !security.referrerPolicy ||
      !security.permissionsPolicy || !security.hsts || !security.csp) failures.push({ security });
}

if (seoResult.sitemapStatus !== 200 || !seoResult.sitemapXml || !seoResult.sitemapCount || !seoResult.sitemapUsesCanonicalHost ||
    seoResult.rssStatus !== 200 || !seoResult.rssXml || !seoResult.rssItemCount || !seoResult.rssHasChannelTitle) {
  failures.push({ seoResult });
}

// Preserve the two redirects present in the historical production D1 inventory.
for (const [path, destination] of [["/favicon.ico", "/favicon.svg"], ["/feed/", "/rss.xml"]]) {
  const response = await fetch(new URL(path, base), { redirect: "manual" });
  const result = {
    path,
    status: response.status,
    location: response.headers.get("location"),
    expectedLocation: destination,
  };
  console.log(JSON.stringify(result));
  if (response.status !== 301 || result.location !== destination) failures.push(result);
}
const faviconResponse = await fetch(new URL("/favicon.svg", base));
const faviconBody = await faviconResponse.text();
if (faviconResponse.status !== 200 || !faviconBody.includes("<svg")) {
  failures.push({ path: "/favicon.svg", status: faviconResponse.status, validSvg: faviconBody.includes("<svg") });
}

for (const path of ["/admin/","/login/"]) {
  const response = await fetch(new URL(path, base), { redirect: "manual" });
  const result = { path, expected: 404, actual: response.status };
  console.log(JSON.stringify(result));
  if (response.status !== 404) failures.push(result);
}

for (const path of ["/api/contact","/api/newsletter/subscribe","/api/newsletter/confirm","/api/partnerships"]) {
  for (const method of ["GET","POST"]) {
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

console.log(JSON.stringify({ publicFunctionalityChecks: 5, retiredApiChecks: 8, failures: failures.length, details: failures }));
if (failures.length) process.exitCode = 1;
