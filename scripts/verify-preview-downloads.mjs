import assert from "node:assert/strict";

const base = process.env.PREVIEW_URL || "https://hostdebitmedia-preview.hdmd.workers.dev";
const origin = new URL(base).origin;
const downloads = [
  ["agency-acceptance-gate-tests-v1",756,"text/csv","agency-acceptance-gate-tests.csv"],
  ["agency-onboarding-trigger-tests-v1",596,"text/csv","agency-onboarding-trigger-tests.csv"],
  ["agency-operations-calculator-tests-v1",1742,"text/csv","hostdebitmedia-agency-operations-calculator-tests-v1.csv"],
  ["agency-operations-calculators-v1",9643,"text/html","hostdebitmedia-agency-operations-calculators-v1.html"],
  ["agency-operations-toolkit-v2",31266,"application/vnd.openxmlformats-officedocument.spreadsheetml.sheet","hostdebitmedia-agency-operations-toolkit-v2.xlsx"],
  ["agency-reporting-cost-calculator-v1",6908,"text/html","hostdebitmedia-agency-reporting-cost-calculator-v1.html"],
  ["agency-reporting-dashboard-v1",7989,"text/html","hostdebitmedia-agency-reporting-dashboard-v1.html"],
  ["agency-reporting-evaluation-protocol-v1",3952,"text/plain","hostdebitmedia-reporting-evaluation-protocol-v1.txt"],
  ["agency-reporting-workload-sql-v1",1679,"text/plain","hostdebitmedia-reporting-workload-reference-v1.sql"],
  ["agency-reporting-workload-tco-v1",1250,"text/csv","hostdebitmedia-reporting-workload-tco-v1.csv"],
  ["agency-workflow-sql-reference-tests-v1",4059,"text/csv","hostdebitmedia-agency-workflow-sql-reference-tests-v1.csv"],
  ["client-approval-tracker-v1",150,"text/csv","client-approval-tracker.csv"],
  ["client-approval-tracker-v2",255,"text/csv","client-approval-tracker-v2.csv"],
  ["client-intake-form-v1",2113,"text/plain","client-intake-form-template.txt"],
  ["client-intake-form-v2",2556,"text/plain","client-intake-form-template-v2.txt"],
  ["client-onboarding-email-template-v1",3368,"text/plain","client-onboarding-email-template.txt"],
  ["client-onboarding-questionnaire-v1",1707,"text/plain","client-onboarding-questionnaire.txt"],
  ["client-onboarding-questionnaire-v2",2366,"text/plain","client-onboarding-questionnaire-v2.txt"],
  ["client-sign-off-template-v1",1317,"text/plain","client-sign-off-template.txt"],
  ["client-welcome-packet-template-v1",2384,"text/plain","client-welcome-packet-template.txt"],
  ["digital-agency-client-intake-v1",951,"text/plain","digital-agency-client-intake-form.txt"],
  ["digital-agency-client-intake-v2",1373,"text/plain","digital-agency-client-intake-form-v2.txt"],
  ["independent-agency-workflow-test-results-v1",4068,"text/csv","hostdebitmedia-independent-workflow-test-results-v1.csv"],
  ["monthly-client-reporting-v1",1792,"text/plain","monthly-client-reporting-checklist.txt"],
  ["monthly-client-reporting-v2",2339,"text/plain","monthly-client-reporting-checklist-v2.txt"],
  ["onboarding-checklist-v1",5763,"application/vnd.openxmlformats-officedocument.spreadsheetml.sheet","client-onboarding-checklist.xlsx"],
  ["planable-recurpost-cost-scenarios-v1",646,"text/csv","planable-recurpost-cost-scenarios.csv"],
  ["website-content-checklist-template-v1",595,"text/plain","website-content-checklist-template.txt"],
  ["website-content-checklist-xlsx-v1",7586,"application/vnd.openxmlformats-officedocument.spreadsheetml.sheet","website-content-checklist-template.xlsx"],
];

const failures = [];
for (const [slug, expectedSize, expectedMime, expectedFilename] of downloads) {
  const url = new URL(`/downloads/${slug}/`, base);
  try {
    const response = await fetch(url);
    const bytes = new Uint8Array(await response.arrayBuffer());
    const mime = (response.headers.get("content-type") || "").split(";")[0].trim().toLowerCase();
    const disposition = response.headers.get("content-disposition") || "";
    const actualDisposition = disposition.split(";")[0].trim().toLowerCase();
    const filename = disposition.match(/filename="([^"]+)"/i)?.[1] || "";
    const checks = {
      status: response.status === 200,
      mime: mime === expectedMime,
      disposition: actualDisposition === "attachment",
      filename: filename === expectedFilename,
      size: bytes.byteLength === expectedSize,
      nosniff: response.headers.get("x-content-type-options") === "nosniff"
    };
    if (expectedMime === "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet") {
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

// Verify the migration-side taxonomy is reflected in the homepage.
try {
  const homepageResponse = await fetch(new URL("/", base));
  const homepage = await homepageResponse.text();
  const taxonomy = {
    status: homepageResponse.status === 200,
    workflowGuides: /\\b22 guides\\b/.test(homepage),
    softwareGuides: /\\b19 guides\\b/.test(homepage),
    resources: /\\b2 resources\\b/.test(homepage)
  };
  console.log(JSON.stringify({homepageTaxonomy: taxonomy}));
  if (Object.values(taxonomy).some(value => !value)) {
    failures.push({path:"/",taxonomy});
  }
} catch (error) {
  failures.push({path:"/",error:String(error),check:"homepage taxonomy"});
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
