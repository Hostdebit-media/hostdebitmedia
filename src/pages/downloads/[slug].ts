import type { APIRoute } from "astro";

export const prerender = false;

const downloads = {
  "planable-recurpost-cost-scenarios-v1": { file: "planable-recurpost-cost-scenarios-v1.csv", disposition: "attachment" },
  "agency-workflow-sql-reference-tests-v1": { file: "agency-workflow-sql-reference-tests-v1.csv", disposition: "attachment" },
  "agency-reporting-workload-sql-v1": { file: "agency-reporting-workload-sql-v1.sql", disposition: "attachment" },
  "agency-reporting-evaluation-protocol-v1": { file: "agency-reporting-evaluation-protocol-v1.txt", disposition: "attachment" },
  "digital-agency-client-intake-v2": { file: "digital-agency-client-intake-v2.txt", disposition: "attachment" },
  "client-onboarding-email-template-v1": { file: "client-onboarding-email-template-v1.txt", disposition: "attachment" },
  "agency-onboarding-trigger-tests-v1": { file: "agency-onboarding-trigger-tests-v1.csv", disposition: "attachment" },
  "agency-reporting-dashboard-v1": { file: "agency-reporting-dashboard-v1.html", disposition: "inline" },
  "client-sign-off-template-v1": { file: "client-sign-off-template-v1.txt", disposition: "attachment" },
  "agency-acceptance-gate-tests-v1": { file: "agency-acceptance-gate-tests-v1.csv", disposition: "attachment" },
  "client-welcome-packet-template-v1": { file: "client-welcome-packet-template-v1.txt", disposition: "attachment" },
  "website-content-checklist-xlsx-v1": { file: "website-content-checklist-xlsx-v1.xlsx", disposition: "attachment" },
  "website-content-checklist-template-v1": { file: "website-content-checklist-template-v1.txt", disposition: "attachment" },
  "agency-operations-toolkit-v2": { file: "agency-operations-toolkit-v2.xlsx", disposition: "attachment" },
  "client-intake-form-v2": { file: "client-intake-form-template-v2.txt", disposition: "attachment" },
  "client-onboarding-questionnaire-v2": { file: "client-onboarding-questionnaire-v2.txt", disposition: "attachment" },
  "onboarding-checklist-v1": { file: "onboarding-checklist-v1.xlsx", disposition: "attachment" },
  "client-intake-form-v1": { file: "client-intake-v1.txt", disposition: "attachment" },
  "client-onboarding-questionnaire-v1": { file: "client-onboarding-questionnaire-v1.txt", disposition: "attachment" },
  "monthly-client-reporting-v2": { file: "monthly-client-reporting-checklist-v2.txt", disposition: "attachment" },
  "monthly-client-reporting-v1": { file: "monthly-client-reporting-v1.txt", disposition: "attachment" },
  "client-approval-tracker-v2": { file: "client-approval-tracker-v2.csv", disposition: "attachment" },
  "client-approval-tracker-v1": { file: "client-approval-tracker-v1.csv", disposition: "attachment" },
  "agency-operations-calculators-v1": { file: "agency-operations-calculators-v1.html", disposition: "inline" },
  "agency-reporting-cost-calculator-v1": { file: "agency-reporting-cost-calculator-v1.html", disposition: "inline" },
  "agency-operations-calculator-tests-v1": { file: "agency-operations-calculator-tests-v1.csv", disposition: "attachment" },
  "agency-reporting-workload-tco-v1": { file: "hostdebitmedia-reporting-workload-tco-v1.csv", disposition: "attachment" },
  "independent-agency-workflow-test-results-v1": { file: "independent-agency-workflow-test-results-v1.csv", disposition: "attachment" },
} as const;

type DownloadSlug = keyof typeof downloads;

type R2ObjectBody = {
  body: ReadableStream<Uint8Array>;
  size: number;
  httpMetadata?: { contentType?: string };
};

type RuntimeEnv = {
  MEDIA?: { get: (key: string) => Promise<R2ObjectBody | null> };
};

export const GET: APIRoute = async ({ params, locals }) => {
  const slug = params.slug as DownloadSlug | undefined;
  const resource = slug ? downloads[slug] : undefined;

  if (!resource) {
    return new Response("Not found", { status: 404 });
  }

  const runtime = (locals as unknown as {
    runtime?: { env?: RuntimeEnv };
  }).runtime;
  const media = runtime?.env?.MEDIA;

  if (!media) {
    return new Response("Download storage is unavailable", {
      status: 503,
      headers: { "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff" },
    });
  }

  let object: R2ObjectBody | null;
  try {
    object = await media.get(`downloads/${resource.file}`);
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

  const headers = new Headers();
  headers.set("Content-Type", object.httpMetadata?.contentType || "application/octet-stream");
  headers.set("Content-Length", String(object.size));
  headers.set("Content-Disposition", `${resource.disposition}; filename="${resource.file}"`);
  headers.set("X-Content-Type-Options", "nosniff");
  headers.set("Cache-Control", "public, max-age=3600");

  if (resource.file.endsWith(".html")) {
    headers.set("Content-Type", "text/html; charset=utf-8");
    headers.set("Content-Security-Policy", "default-src 'self'; style-src 'self' 'unsafe-inline'; script-src 'self' 'unsafe-inline'; object-src 'none'; base-uri 'none'");
  }

  return new Response(object.body, { status: 200, headers });
};
