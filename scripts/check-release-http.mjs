#!/usr/bin/env node
/**
 * Read-only release HTTP probe for Hostdebit Media.
 * Production candidates + /search/ + /rss.xml; Preview robots.txt only.
 * No link crawling, authentication, form submissions, or remote mutations.
 *
 * Usage: node scripts/check-release-http.mjs [--production URL] [--preview URL] [--output DIR]
 */
import { mkdir, writeFile } from "node:fs/promises";
import { resolve } from "node:path";

const DEFAULT_PRODUCTION = "https://hostdebitmedia.com";
const DEFAULT_PREVIEW = "https://hostdebitmedia-preview.hdmd.workers.dev";
const TIMEOUT_MS = 15_000;
const MAX_REDIRECTS = 10;
const productionPaths = [
  "/rss.xml",
  "/downloads/client-intake-form-v2/",
  "/downloads/client-onboarding-questionnaire-v2/",
  "/downloads/client-intake-form-v1/",
  "/downloads/client-onboarding-questionnaire-v1/",
  "/downloads/monthly-client-reporting-v2/",
  "/downloads/monthly-client-reporting-v1/",
  "/downloads/digital-agency-client-intake-v2/",
  "/downloads/agency-reporting-evaluation-protocol-v1/",
  "/downloads/client-onboarding-email-template-v1/",
  "/downloads/client-sign-off-template-v1/",
  "/downloads/website-content-checklist-template-v1/",
  "/downloads/client-welcome-packet-template-v1/",
  "/downloads/agency-reporting-workload-sql-v1/",
  "/search/",
];

function parseArgs(argv) {
  const args = { production: DEFAULT_PRODUCTION, preview: DEFAULT_PREVIEW, output: "docs/release/evidence" };
  for (let i = 0; i < argv.length; i += 1) {
    const key = argv[i];
    if (key === "--production" && argv[i + 1]) args.production = argv[++i];
    else if (key === "--preview" && argv[i + 1]) args.preview = argv[++i];
    else if (key === "--output" && argv[i + 1]) args.output = argv[++i];
    else if (key === "--help") {
      console.log("Usage: node scripts/check-release-http.mjs [--production URL] [--preview URL] [--output DIR]");
      process.exit(0);
    } else throw new Error("Unknown or incomplete argument: " + key);
  }
  for (const key of ["production", "preview"]) {
    const url = new URL(args[key]);
    if (url.protocol !== "https:") throw new Error("--" + key + " must use HTTPS");
    args[key] = url.origin;
  }
  return args;
}

function csvCell(value) {
  let text = value == null ? "" : String(value);
  if (/^[=+\-@]/.test(text)) text = "'" + text;
  return '"' + text.replaceAll('"', '""') + '"';
}

function extractHtmlSignals(body, contentType) {
  if (!/html/i.test(contentType || "")) return {};
  const title = body.match(/<title\b[^>]*>([\s\S]*?)<\/title>/i)?.[1]
    ?.replace(/<[^>]*>/g, "").replace(/\s+/g, " ").trim() ?? "";
  const meta = (name) => {
    const patterns = [
      new RegExp('<meta\\s+[^>]*(?:name|property)=["\\x27]' + name + '["\\x27][^>]*content=["\\x27]([^"\\x27]*)["\\x27][^>]*>', "i"),
      new RegExp('<meta\\s+[^>]*content=["\\x27]([^"\\x27]*)["\\x27][^>]*(?:name|property)=["\\x27]' + name + '["\\x27][^>]*>', "i"),
    ];
    for (const pattern of patterns) {
      const match = body.match(pattern);
      if (match) return match[1].trim();
    }
    return "";
  };
  const canonical = body.match(/<link\b[^>]*rel=["']canonical["'][^>]*href=["']([^"']+)["'][^>]*>/i)?.[1]
    ?? body.match(/<link\b[^>]*href=["']([^"']+)["'][^>]*rel=["']canonical["'][^>]*>/i)?.[1]
    ?? "";
  return { title, meta_description: meta("description"), meta_robots: meta("robots"), canonical };
}

async function probe(url, environment, kind) {
  const redirects = [];
  let current = url;
  let response;
  let body = "";
  let error = "";
  try {
    for (let hop = 0; hop <= MAX_REDIRECTS; hop += 1) {
      response = await fetch(current, {
        method: "GET",
        redirect: "manual",
        signal: AbortSignal.timeout(TIMEOUT_MS),
        headers: { "user-agent": "HostdebitMedia-ReleaseReadOnlyProbe/1.0", accept: "*/*" },
      });
      const location = response.headers.get("location");
      if ([301, 302, 303, 307, 308].includes(response.status) && location) {
        const next = new URL(location, current).toString();
        redirects.push(response.status + " " + current + " -> " + next);
        await response.body?.cancel();
        if (hop === MAX_REDIRECTS) throw new Error("Redirect limit exceeded (" + MAX_REDIRECTS + ")");
        current = next;
        continue;
      }
      const contentType = response.headers.get("content-type") || "";
      if (/text\/|json|xml|javascript/i.test(contentType)) body = await response.text();
      else {
        const bytes = await response.arrayBuffer();
        body = "[binary body: " + bytes.byteLength + " bytes]";
      }
      break;
    }
  } catch (cause) {
    error = cause instanceof Error ? cause.message : String(cause);
  }
  const headers = response?.headers;
  const signals = extractHtmlSignals(body, headers?.get("content-type") || "");
  const robotsBody = environment === "Preview" && kind === "robots" ? body : "";
  return {
    environment, kind, requested_url: url, final_url: current,
    status: response?.status ?? "", status_text: response?.statusText ?? "",
    redirects: redirects.join(" | "), redirect_count: redirects.length,
    content_type: headers?.get("content-type") || "",
    content_length: headers?.get("content-length") || "",
    content_disposition: headers?.get("content-disposition") || "",
    x_robots_tag: headers?.get("x-robots-tag") || "",
    cache_control: headers?.get("cache-control") || "",
    title: signals.title || "", meta_description: signals.meta_description || "",
    meta_robots: signals.meta_robots || "", canonical: signals.canonical || "",
    robots_disallow_all: robotsBody ? /^User-agent:\s*\*\s*[\s\S]*?^Disallow:\s*\/\s*$/im.test(robotsBody) : "",
    error,
  };
}

function toMarkdown(rows, generatedAt) {
  const lines = [
    "# HTTP release probe", "",
    "- Generated: " + generatedAt,
    "- Mode: read-only GET requests; no authentication, forms, link crawling, or remote mutations.",
    "- Production: 14 missing-crawl URLs plus /search/ and /rss.xml.",
    "- Preview: /robots.txt only; no Preview page URLs are fetched.",
    "",
    "| Environment | URL | HTTP | Final URL | Redirects | Content-Type | Description | Error |",
    "|---|---|---:|---|---:|---|---|---|",
  ];
  for (const row of rows) {
    const cells = [
      row.environment, row.requested_url, row.status || "NO RESPONSE", row.final_url,
      row.redirect_count, row.content_type,
      row.meta_description ? "Present" : (row.kind === "html" ? "Missing" : "N/A"), row.error,
    ].map((v) => String(v ?? "").replaceAll("|", "\\|").replaceAll("\n", " "));
    lines.push("| " + cells.join(" | ") + " |");
  }
  lines.push("", "## Detailed observations", "");
  for (const row of rows) {
    lines.push("### " + row.environment + ": " + row.requested_url);
    lines.push("- Status: " + (row.status || "no response") + " " + row.status_text);
    lines.push("- Final URL: " + row.final_url);
    lines.push("- Redirect chain: " + (row.redirects || "none"));
    lines.push("- Content-Type: " + (row.content_type || "not returned"));
    lines.push("- Content-Length: " + (row.content_length || "not returned"));
    lines.push("- Content-Disposition: " + (row.content_disposition || "not returned"));
    lines.push("- X-Robots-Tag: " + (row.x_robots_tag || "not returned"));
    if (row.kind === "html") {
      lines.push("- Title: " + (row.title || "missing"));
      lines.push("- Meta description: " + (row.meta_description || "missing"));
      lines.push("- Meta robots: " + (row.meta_robots || "missing"));
      lines.push("- Canonical: " + (row.canonical || "missing"));
    }
    if (row.kind === "robots") lines.push("- Disallow all detected: " + row.robots_disallow_all);
    if (row.error) lines.push("- Error: " + row.error);
    lines.push("");
  }
  lines.push(
    "## Interpretation limits", "",
    "- A 2xx response proves only that this request received a successful HTTP response; it does not prove browser rendering or download integrity.",
    "- Content-Length may be absent or describe a transfer encoding; compare with inventory sizes only when reliable.",
    "- Preview robots.txt is requested intentionally. Preview page URLs are not fetched because the source policy disallows crawling.",
    "- This is a targeted diagnostic probe, not a full site crawler or Lighthouse audit.", "",
  );
  return lines.join("\n");
}

const args = parseArgs(process.argv.slice(2));
const generatedAt = new Date().toISOString();
const jobs = [
  ...productionPaths.map((path) => ({
    url: new URL(path, args.production).toString(), environment: "Production",
    kind: path === "/search/" ? "html" : path === "/rss.xml" ? "rss" : "download",
  })),
  { url: new URL("/robots.txt", args.preview).toString(), environment: "Preview", kind: "robots" },
];
const rows = [];
for (const job of jobs) rows.push(await probe(job.url, job.environment, job.kind));

const stamp = generatedAt.replaceAll(":", "-").replaceAll(".", "-");
const outputDir = resolve(args.output);
await mkdir(outputDir, { recursive: true });
const csvPath = resolve(outputDir, "http-check-" + stamp + ".csv");
const mdPath = resolve(outputDir, "http-check-" + stamp + ".md");
const columns = [
  "environment", "kind", "requested_url", "final_url", "status", "status_text",
  "redirects", "redirect_count", "content_type", "content_length", "content_disposition",
  "x_robots_tag", "cache_control", "title", "meta_description", "meta_robots",
  "canonical", "robots_disallow_all", "error",
];
const csv = [columns.join(","), ...rows.map((row) => columns.map((column) => csvCell(row[column])).join(","))].join("\n") + "\n";
await writeFile(csvPath, csv, "utf8");
await writeFile(mdPath, toMarkdown(rows, generatedAt), "utf8");
const counts = rows.reduce((acc, row) => {
  const key = row.status ? String(Math.floor(Number(row.status) / 100)) + "xx" : "no_response";
  acc[key] = (acc[key] || 0) + 1;
  return acc;
}, {});
console.log(JSON.stringify({ generatedAt, requested: rows.length, counts, csv: csvPath, markdown: mdPath }, null, 2));
