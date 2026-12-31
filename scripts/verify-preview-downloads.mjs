import assert from "node:assert/strict";

const base = process.env.PREVIEW_URL || "https://hostdebitmedia-preview.hdmd.workers.dev";
const downloads = [
  ["planable-recurpost-cost-scenarios-v1",646,"text/csv","attachment"],
  ["agency-workflow-sql-reference-tests-v1",4059,"text/csv","attachment"],
  ["agency-reporting-workload-sql-v1",1679,"application/sql","attachment"],
  ["agency-reporting-evaluation-protocol-v1",3952,"text/plain","attachment"],
  ["digital-agency-client-intake-v2",1373,"text/plain","attachment"],
  ["client-onboarding-email-template-v1",3368,"text/plain","attachment"],
  ["agency-onboarding-trigger-tests-v1",596,"text/csv","attachment"],
  ["agency-reporting-dashboard-v1",7989,"text/html","inline"],
  ["client-sign-off-template-v1",1317,"text/plain","attachment"],
  ["agency-acceptance-gate-tests-v1",756,"text/csv","attachment"],
  ["client-welcome-packet-template-v1",2384,"text/plain","attachment"],
  ["website-content-checklist-xlsx-v1",7586,"application/vnd.openxmlformats-officedocument.spreadsheetml.sheet","attachment"],
  ["website-content-checklist-template-v1",595,"text/plain","attachment"]
];

const failures = [];
for (const [slug, expectedSize, expectedMime, expectedDisposition] of downloads) {
  const url = new URL(`/downloads/${slug}/`, base);
  try {
    const response = await fetch(url);
    const bytes = new Uint8Array(await response.arrayBuffer());
    const mime = (response.headers.get("content-type") || "").split(";")[0].trim().toLowerCase();
    const disposition = response.headers.get("content-disposition") || "";
    const actualDisposition = disposition.split(";")[0].trim().toLowerCase();
    const checks = {
      status: response.status === 200,
      mime: mime === expectedMime,
      disposition: actualDisposition === expectedDisposition,
      size: bytes.byteLength === expectedSize
    };
    if (slug === "website-content-checklist-xlsx-v1") {
      checks.xlsxSignature = bytes[0] === 0x50 && bytes[1] === 0x4b && bytes[2] === 0x03 && bytes[3] === 0x04;
    }
    if (Object.values(checks).some(v => !v)) failures.push({url:url.pathname,status:response.status,mime,disposition,size:bytes.byteLength,checks});
    console.log(JSON.stringify({path:url.pathname,status:response.status,mime,disposition,size:bytes.byteLength,checks}));
  } catch (error) {
    failures.push({url:url.pathname,error:String(error)});
  }
}

// Crawl internal HTML links from the main content routes. Ignore external links,
// fragments, mailto/tel/javascript URLs, and non-HTML assets.
const seeds = ["/","/start-here/","/software/","/workflows/","/templates/","/topics/"];
const queue = [...seeds];
const visited = new Set();
const broken = [];
while (queue.length && visited.size < 400) {
  const path = queue.shift();
  if (visited.has(path)) continue;
  visited.add(path);
  let response;
  try { response = await fetch(new URL(path, base), {redirect:"follow"}); }
  catch (error) { broken.push({path,error:String(error)}); continue; }
  const type = response.headers.get("content-type") || "";
  if (!response.ok) {
    broken.push({path,status:response.status,finalUrl:response.url});
    continue;
  }
  if (!type.includes("text/html")) continue;
  const html = await response.text();
  for (const match of html.matchAll(/(?:href|src)\\s*=\\s*["']([^"'#]+)["']/gi)) {
    const raw = match[1].trim();
    if (!raw || /^(mailto:|tel:|javascript:|data:)/i.test(raw)) continue;
    let target;
    try { target = new URL(raw, response.url); } catch { continue; }
    if (target.origin !== new URL(base).origin) continue;
    if (/\\.(?:css|js|png|jpe?g|gif|svg|webp|ico|woff2?|ttf|pdf|zip)$/i.test(target.pathname)) continue;
    const next = target.pathname.endsWith("/") ? target.pathname : target.pathname;
    if (!visited.has(next)) queue.push(next);
  }
}
console.log(JSON.stringify({crawl:{visited:visited.size,broken},downloadFailures:failures.length,downloadCount:downloads.length}));
if (failures.length || broken.length || visited.size >= 400) {
  if (visited.size >= 400) console.error("Crawl safety cap reached; results may be incomplete.");
  process.exitCode = 1;
}
