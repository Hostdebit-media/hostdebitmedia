import assert from "node:assert/strict";

const base = process.env.PREVIEW_URL || "https://hostdebitmedia-preview.hdmd.workers.dev";
const origin = new URL(base).origin;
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
  ["website-content-checklist-template-v1",595,"text/plain","attachment"],
  ["agency-operations-toolkit-v2",31266,"application/vnd.openxmlformats-officedocument.spreadsheetml.sheet","attachment"],
  ["client-intake-form-v2",2556,"text/plain","attachment"],
  ["client-onboarding-questionnaire-v2",2366,"text/plain","attachment"],
  ["onboarding-checklist-v1",5763,"application/vnd.openxmlformats-officedocument.spreadsheetml.sheet","attachment"],
  ["client-intake-form-v1",2113,"text/plain","attachment"],
  ["client-onboarding-questionnaire-v1",1707,"text/plain","attachment"],
  ["monthly-client-reporting-v2",2339,"text/plain","attachment"],
  ["monthly-client-reporting-v1",1792,"text/plain","attachment"],
  ["client-approval-tracker-v2",255,"text/csv","attachment"],
  ["client-approval-tracker-v1",150,"text/csv","attachment"],
  ["agency-operations-calculators-v1",9643,"text/html","inline"],
  ["agency-reporting-cost-calculator-v1",6908,"text/html","inline"],
  ["agency-operations-calculator-tests-v1",1742,"text/csv","attachment"],
  ["agency-reporting-workload-tco-v1",1250,"text/csv","attachment"],
  ["independent-agency-workflow-test-results-v1",4068,"text/csv","attachment"]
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
    if (slug === "agency-reporting-dashboard-v1") {
      checks.contentSecurityPolicy = Boolean(response.headers.get("content-security-policy"));
    }
    if (slug === "website-content-checklist-xlsx-v1") {
      checks.xlsxSignature = bytes[0] === 0x50 && bytes[1] === 0x4b && bytes[2] === 0x03 && bytes[3] === 0x04;
    }
    if (Object.values(checks).some(value => !value)) {
      failures.push({path:url.pathname,status:response.status,mime,disposition,size:bytes.byteLength,checks});
    }
    console.log(JSON.stringify({path:url.pathname,status:response.status,mime,disposition,size:bytes.byteLength,checks}));
  } catch (error) {
    failures.push({path:url.pathname,error:String(error)});
  }
}

// Crawl same-origin HTML links. Query strings and fragments are discarded for route identity.
const seeds = ["/","/start-here/","/software/","/workflows/","/templates/","/topics/"];
const queue = [...seeds];
const visited = new Set();
const broken = [];
const maxPages = 400;
while (queue.length && visited.size < maxPages) {
  const path = queue.shift();
  if (visited.has(path)) continue;
  visited.add(path);

  let response;
  try {
    response = await fetch(new URL(path, base), { redirect: "follow" });
  } catch (error) {
    broken.push({path,error:String(error)});
    continue;
  }

  if (!response.ok) {
    broken.push({path,status:response.status,finalUrl:response.url});
    continue;
  }

  const type = response.headers.get("content-type") || "";
  if (!type.toLowerCase().includes("text/html")) continue;

  const html = await response.text();
  for (const match of html.matchAll(/(?:href|src)\s*=\s*["']([^"']+)["']/gi)) {
    const raw = match[1].trim();
    if (!raw || raw.startsWith("#") || /^(mailto:|tel:|javascript:|data:)/i.test(raw)) continue;

    let target;
    try {
      target = new URL(raw, response.url);
    } catch {
      continue;
    }
    if (target.origin !== origin) continue;
    if (/\.(?:css|js|png|jpe?g|gif|svg|webp|ico|woff2?|ttf|pdf|zip|xml)$/i.test(target.pathname)) continue;

    const next = target.pathname || "/";
    if (!visited.has(next) && !queue.includes(next)) queue.push(next);
  }
}

const crawlSummary = { visited: visited.size, queuedAtEnd: queue.length, broken };
console.log(JSON.stringify({crawl:crawlSummary,downloadFailures:failures.length,downloadCount:downloads.length}));
if (failures.length || broken.length || queue.length || visited.size >= maxPages) {
  if (visited.size >= maxPages) console.error("Crawl safety cap reached; results may be incomplete.");
  process.exitCode = 1;
}
