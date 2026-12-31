import type { APIRoute } from "astro";

export const prerender = false;

const downloads = {
  "agency-acceptance-gate-tests-v1": { key: "agency-acceptance-gate-tests.csv", filename: "agency-acceptance-gate-tests.csv", mime: "text/csv; charset=utf-8", size: 756 },
  "agency-onboarding-trigger-tests-v1": { key: "agency-onboarding-trigger-tests.csv", filename: "agency-onboarding-trigger-tests.csv", mime: "text/csv; charset=utf-8", size: 596 },
  "agency-operations-calculator-tests-v1": { key: "agency-operations-calculator-tests-v1.csv", filename: "hostdebitmedia-agency-operations-calculator-tests-v1.csv", mime: "text/csv; charset=utf-8", size: 1742 },
  "agency-operations-calculators-v1": { key: "agency-operations-calculators-v1.html", filename: "hostdebitmedia-agency-operations-calculators-v1.html", mime: "text/html; charset=utf-8", size: 9643 },
  "agency-operations-toolkit-v2": { key: "agency-operations-toolkit-v2.xlsx", filename: "hostdebitmedia-agency-operations-toolkit-v2.xlsx", mime: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", size: 31266 },
  "agency-reporting-cost-calculator-v1": { key: "agency-reporting-cost-calculator-v1.html", filename: "hostdebitmedia-agency-reporting-cost-calculator-v1.html", mime: "text/html; charset=utf-8", size: 6908 },
  "agency-reporting-dashboard-v1": { key: "hostdebitmedia-agency-reporting-dashboard-v1.html", filename: "hostdebitmedia-agency-reporting-dashboard-v1.html", mime: "text/html; charset=utf-8", size: 7989 },
  "agency-reporting-evaluation-protocol-v1": { key: "hostdebitmedia-reporting-evaluation-protocol-v1.txt", filename: "hostdebitmedia-reporting-evaluation-protocol-v1.txt", mime: "text/plain; charset=utf-8", size: 3952 },
  "agency-reporting-workload-sql-v1": { key: "hostdebitmedia-reporting-workload-reference-v1.sql", filename: "hostdebitmedia-reporting-workload-reference-v1.sql", mime: "text/plain; charset=utf-8", size: 1679 },
  "agency-reporting-workload-tco-v1": { key: "hostdebitmedia-reporting-workload-tco-v1.csv", filename: "hostdebitmedia-reporting-workload-tco-v1.csv", mime: "text/csv; charset=utf-8", size: 1250 },
  "agency-workflow-sql-reference-tests-v1": { key: "agency-workflow-sql-reference-tests-v1.csv", filename: "hostdebitmedia-agency-workflow-sql-reference-tests-v1.csv", mime: "text/csv; charset=utf-8", size: 4059 },
  "client-approval-tracker-v1": { key: "client-approval-tracker-v1.csv", filename: "client-approval-tracker.csv", mime: "text/csv; charset=utf-8", size: 150 },
  "client-approval-tracker-v2": { key: "client-approval-tracker-v2.csv", filename: "client-approval-tracker-v2.csv", mime: "text/csv; charset=utf-8", size: 255 },
  "client-intake-form-v1": { key: "client-intake-v1.txt", filename: "client-intake-form-template.txt", mime: "text/plain; charset=utf-8", size: 2113 },
  "client-intake-form-v2": { key: "client-intake-form-template-v2.txt", filename: "client-intake-form-template-v2.txt", mime: "text/plain; charset=utf-8", size: 2556 },
  "client-onboarding-email-template-v1": { key: "client-onboarding-email-template-v1.txt", filename: "client-onboarding-email-template.txt", mime: "text/plain; charset=utf-8", size: 3368 },
  "client-onboarding-questionnaire-v1": { key: "client-onboarding-questionnaire-v1.txt", filename: "client-onboarding-questionnaire.txt", mime: "text/plain; charset=utf-8", size: 1707 },
  "client-onboarding-questionnaire-v2": { key: "client-onboarding-questionnaire-v2.txt", filename: "client-onboarding-questionnaire-v2.txt", mime: "text/plain; charset=utf-8", size: 2366 },
  "client-sign-off-template-v1": { key: "client-sign-off-template-v1.txt", filename: "client-sign-off-template.txt", mime: "text/plain; charset=utf-8", size: 1317 },
  "client-welcome-packet-template-v1": { key: "client-welcome-packet-template-v1.txt", filename: "client-welcome-packet-template.txt", mime: "text/plain; charset=utf-8", size: 2384 },
  "digital-agency-client-intake-v1": { key: "digital-agency-client-intake-v1.txt", filename: "digital-agency-client-intake-form.txt", mime: "text/plain; charset=utf-8", size: 951 },
  "digital-agency-client-intake-v2": { key: "digital-agency-client-intake-form-v2.txt", filename: "digital-agency-client-intake-form-v2.txt", mime: "text/plain; charset=utf-8", size: 1373 },
  "independent-agency-workflow-test-results-v1": { key: "independent-agency-workflow-test-results-v1.csv", filename: "hostdebitmedia-independent-workflow-test-results-v1.csv", mime: "text/csv; charset=utf-8", size: 4068 },
  "monthly-client-reporting-v1": { key: "monthly-client-reporting-v1.txt", filename: "monthly-client-reporting-checklist.txt", mime: "text/plain; charset=utf-8", size: 1792 },
  "monthly-client-reporting-v2": { key: "monthly-client-reporting-checklist-v2.txt", filename: "monthly-client-reporting-checklist-v2.txt", mime: "text/plain; charset=utf-8", size: 2339 },
  "onboarding-checklist-v1": { key: "onboarding-v1-1.xlsx", filename: "client-onboarding-checklist.xlsx", mime: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", size: 5763 },
  "planable-recurpost-cost-scenarios-v1": { key: "planable-recurpost-cost-scenarios.csv", filename: "planable-recurpost-cost-scenarios.csv", mime: "text/csv; charset=utf-8", size: 646 },
  "website-content-checklist-template-v1": { key: "website-content-checklist-template-v1.txt", filename: "website-content-checklist-template.txt", mime: "text/plain; charset=utf-8", size: 595 },
  "website-content-checklist-xlsx-v1": { key: "website-content-checklist-template-v1.xlsx", filename: "website-content-checklist-template.xlsx", mime: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", size: 7586 },
} as const;

type DownloadSlug = keyof typeof downloads;

type R2ObjectBody = {
  body: ReadableStream<Uint8Array>;
  size: number;
};

type RuntimeEnv = {
  MEDIA?: { get: (key: string) => Promise<R2ObjectBody | null> };
};

export const GET: APIRoute = async ({ params, locals }) => {
  const slug = params.slug as DownloadSlug | undefined;
  const resource = slug ? downloads[slug] : undefined;

  if (!resource) return new Response("Not found", { status: 404 });

  const runtime = (locals as unknown as { runtime?: { env?: RuntimeEnv } }).runtime;
  const media = runtime?.env?.MEDIA;

  if (!media) {
    return new Response("Download storage is unavailable", {
      status: 503,
      headers: { "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff" },
    });
  }

  let object: R2ObjectBody | null;
  try {
    object = await media.get(`downloads/${resource.key}`);
  } catch {
    return new Response("Download storage request failed", {
      status: 502,
      headers: { "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff" },
    });
  }

  if (!object) {
    return new Response("Download file not found", {
      status: 404,
      headers: { "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff" },
    });
  }

  if (object.size !== resource.size) {
    return new Response("Download integrity check failed", {
      status: 502,
      headers: { "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff" },
    });
  }

  const headers = new Headers({
    "Content-Type": resource.mime,
    "Content-Length": String(object.size),
    "Content-Disposition": `attachment; filename="${resource.filename}"`,
    "X-Content-Type-Options": "nosniff",
    "Cache-Control": "public, max-age=3600",
  });

  return new Response(object.body, { status: 200, headers });
};
