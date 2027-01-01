#!/usr/bin/env node
/**
 * 81-URL HTTP validation — read-only procedure for
 * docs/release/evidence/step-02-url-matrix-2026-12-31.csv (81 owner-provided rows).
 *
 * SAFETY:
 *   - Performs GET requests only. Never submits forms, never authenticates,
 *     never sends cookies, never writes to any remote system.
 *   - Redirects are followed ONLY within the explicitly approved host set
 *     (see buildRedirectPolicy). Cross-host redirects are recorded with the
 *     chain and classified REDIRECT_EXTERNAL; they are never followed.
 *   - REDIRECT_LOOP (a URL repeats in the chain) and MAX_HOPS (chain longer
 *     than MAX_REDIRECTS with no repeat) are distinct classifications.
 *   - No results are invented: rows that are not processed keep
 *     http_status_verification=NOT_RUN in the output.
 *   - It does NOT deploy or require a Preview deployment; run --preview only
 *     when an authorized Preview origin exists.
 *
 * Per row recorded:
 *   production_status, redirect chain, final destination, content type,
 *   response time (ms), canonical URL (from the final HTML when present),
 *   error classification, and the same set against --preview origin.
 *
 * Error classes: DNS, TLS, TIMEOUT, NETWORK, REDIRECT_LOOP, REDIRECT_EXTERNAL,
 * MAX_HOPS, HTTP_4XX, HTTP_5XX, NON_HTML (no canonical extraction), NONE.
 *
 * Usage:
 *   node scripts/validate-url-matrix.mjs [--input <csv>] [--output <csv>]
 *        [--preview https://hostdebitmedia-preview.<account>.workers.dev]
 *        [--allow-hosts host1,host2] [--limit N] [--only /software/]
 *
 * Approved redirect hosts (default): the target URL's own hostname, its
 * `www.`/non-`www` counterpart, hostdebitmedia.com + www.hostdebitmedia.com
 * (the site's canonical hosts), and the --preview origin's hostname when given.
 * --allow-hosts extends the set; it never replaces the safety check.
 *
 * Output columns:
 *   url, production_status, production_redirect_chain, production_final_url,
 *   production_content_type, production_response_time_ms, production_canonical,
 *   production_error_class, preview_status, preview_redirect_chain,
 *   preview_final_url, preview_content_type, preview_response_time_ms,
 *   preview_canonical, preview_error_class, verified_at
 *
 * A committed output file must keep NOT_RUN for every row that has not
 * actually been executed in an authorized environment.
 */
import { readFileSync, writeFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

const args = process.argv.slice(2);
const flag = (name, fallback) => {
  const i = args.indexOf(name);
  return i >= 0 && i + 1 < args.length ? args[i + 1] : fallback;
};
const hasFlag = (name) => args.includes(name);

const input = flag("--input", "docs/release/evidence/step-02-url-matrix-2026-12-31.csv");
const output = flag("--output", "docs/release/evidence/step-02-url-http-validation.csv");
const previewOrigin = flag("--preview");
const extraHosts = String(flag("--allow-hosts", "") ?? "").split(",").map((h) => h.trim()).filter(Boolean);
const limit = Number(flag("--limit", "0"));
const only = flag("--only");

if (limit === 0 && hasFlag("--limit")) {
  console.error("--limit must be a positive number");
  process.exit(2);
}

export const MAX_REDIRECTS = 10;
export const SITE_CANONICAL_HOSTS = ["hostdebitmedia.com", "www.hostdebitmedia.com"];
export const UA = "HostdebitMedia-Release-Audit/1.0 (read-only HTTP validation; no form submission)";
export const TIMEOUT_MS = 15000;

/** Build the approved redirect-host set for a target URL. */
export function buildRedirectPolicy(targetUrl, previewOrigin, extraHosts = []) {
  const hosts = new Set(SITE_CANONICAL_HOSTS);
  const target = new URL(targetUrl);
  hosts.add(target.hostname);
  if (target.hostname.startsWith("www.")) hosts.add(target.hostname.slice(4));
  else hosts.add(`www.${target.hostname}`);
  if (previewOrigin) hosts.add(new URL(previewOrigin).hostname);
  for (const host of extraHosts) hosts.add(host);
  return { allowedHosts: hosts, maxRedirects: MAX_REDIRECTS };
}

export function classifyError(error) {
  const msg = String(error?.cause?.message ?? error?.message ?? error);
  if (/ENOTFOUND|EAI_AGAIN|getaddrinfo/i.test(msg)) return "DNS";
  if (/CERT|TLS|SSL/i.test(msg)) return "TLS";
  if (/TimeoutError|aborted|timeout/i.test(msg)) return "TIMEOUT";
  if (/ECONNREFUSED|ECONNRESET|EHOSTUNREACH|fetch failed|network/i.test(msg)) return "NETWORK";
  return "NETWORK";
}

function extractCanonical(html) {
  const match = html.match(/<link[^>]+rel=["']canonical["'][^>]*href=["']([^"']+)["']/i)
    ?? html.match(/<link[^>]+href=["']([^"']+)["'][^>]*rel=["']canonical["']/i);
  return match ? match[1] : "";
}

/**
 * Follow a redirect chain under the policy. `fetchImpl` is injectable for tests.
 * Returns { status, redirect_chain, final_url, content_type, response_time_ms,
 * canonical, error_class }.
 */
export async function followChain(startUrl, fetchImpl, policy) {
  const started = Date.now();
  const chain = [];
  const visited = new Set([new URL(startUrl).toString()]);
  let current = startUrl;
  let status = 0;
  let contentType = "";
  for (let hop = 0; hop <= policy.maxRedirects; hop++) {
    const response = await fetchImpl(current, {
      method: "GET",
      redirect: "manual",
      headers: { "user-agent": UA, accept: "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8" },
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    status = response.status;
    contentType = response.headers.get("content-type") ?? "";
    if (![301, 302, 303, 307, 308].includes(status)) {
      const body = await response.text();
      return {
        status: String(status),
        redirect_chain: chain.join(" ; ") || "NONE",
        final_url: current,
        content_type: contentType,
        response_time_ms: String(Date.now() - started),
        canonical: /text\/html/i.test(contentType) ? extractCanonical(body) : "",
        error_class: status >= 500 ? "HTTP_5XX" : status >= 400 ? "HTTP_4XX" : "NONE",
      };
    }
    const location = response.headers.get("location");
    if (!location) { chain.push(`${status} (no Location)`); break; }
    const next = new URL(location, current);
    chain.push(`${status}->${location}`);
    if (!policy.allowedHosts.has(next.hostname)) {
      return {
        status: String(status),
        redirect_chain: [...chain, `EXTERNAL:${next.hostname}`].join(" ; "),
        final_url: current,
        content_type: contentType,
        response_time_ms: String(Date.now() - started),
        canonical: "",
        error_class: "REDIRECT_EXTERNAL",
      };
    }
    const nextStr = next.toString();
    if (visited.has(nextStr)) {
      return {
        status: String(status),
        redirect_chain: [...chain, `LOOP:${nextStr}`].join(" ; "),
        final_url: current,
        content_type: contentType,
        response_time_ms: String(Date.now() - started),
        canonical: "",
        error_class: "REDIRECT_LOOP",
      };
    }
    visited.add(nextStr);
    current = nextStr;
    try { await response.body?.cancel(); } catch { /* body already consumed */ }
  }
  return {
    status: String(status),
    redirect_chain: [...chain, `MAX_HOPS(${policy.maxRedirects})`].join(" ; "),
    final_url: current,
    content_type: contentType,
    response_time_ms: String(Date.now() - started),
    canonical: "",
    error_class: "MAX_HOPS",
  };
}

async function realFetch(url, init) {
  return fetch(url, init);
}

function parseCsv(text) {
  const rows = [];
  let row = [];
  let field = "";
  let inQuotes = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (inQuotes) {
      if (c === '"') {
        if (text[i + 1] === '"') { field += '"'; i += 1; }
        else inQuotes = false;
      } else field += c;
    } else if (c === '"') {
      inQuotes = true;
    } else if (c === ",") {
      row.push(field); field = "";
    } else if (c === "\n") {
      row.push(field); field = "";
      rows.push(row); row = [];
    } else if (c !== "\r") {
      field += c;
    }
  }
  if (field.length > 0 || row.length > 0) { row.push(field); rows.push(row); }
  return rows;
}

function toCsv(rows) {
  return rows
    .map((row) => row.map((v) => (/[",\n]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v)).join(","))
    .join("\n") + "\n";
}

const NOT_RUN = {
  status: "NOT_RUN", redirect_chain: "NOT_RUN", final_url: "NOT_RUN", content_type: "NOT_RUN",
  response_time_ms: "NOT_RUN", canonical: "NOT_RUN", error_class: "NOT_RUN",
};

export async function run({ argv = args, stdout = console.log } = {}) {
  const text = readFileSync(input, "utf8");
  const parsed = parseCsv(text);
  const header = parsed[0];
  const urlIdx = header.indexOf("url");
  if (urlIdx < 0) { console.error("input CSV has no url column"); process.exit(2); }
  const matrixRows = parsed.slice(1).filter((r) => r.length > 1);
  stdout(`Loaded ${matrixRows.length} matrix rows from ${input}`);

  const outHeader = [
    "url",
    "production_status", "production_redirect_chain", "production_final_url", "production_content_type", "production_response_time_ms", "production_canonical", "production_error_class",
    "preview_status", "preview_redirect_chain", "preview_final_url", "preview_content_type", "preview_response_time_ms", "preview_canonical", "preview_error_class",
    "verified_at",
  ];
  const outRows = [outHeader];
  let executed = 0;
  for (const row of matrixRows) {
    const url = row[urlIdx];
    const rec = { ...NOT_RUN,
      preview_status: "NOT_RUN", preview_redirect_chain: "NOT_RUN", preview_final_url: "NOT_RUN", preview_content_type: "NOT_RUN",
      preview_response_time_ms: "NOT_RUN", preview_canonical: "NOT_RUN", preview_error_class: "NOT_RUN" };
    const shouldRun = (limit === 0 || executed < limit) && (!only || url.includes(only));
    if (shouldRun) {
      const policy = buildRedirectPolicy(url, previewOrigin, extraHosts);
      try {
        Object.assign(rec, await followChain(url, realFetch, policy));
      } catch (error) {
        rec.status = "ERROR";
        rec.error_class = classifyError(error);
      }
      if (previewOrigin) {
        try {
          const path = new URL(url).pathname + new URL(url).search;
          const previewPolicy = buildRedirectPolicy(new URL(path, previewOrigin).toString(), previewOrigin, extraHosts);
          Object.assign(rec, Object.fromEntries(Object.entries(
            await followChain(new URL(path, previewOrigin).toString(), realFetch, previewPolicy),
          ).map(([k, v]) => [`preview_${k}`, v])));
        } catch (error) {
          rec.preview_status = "ERROR";
          rec.preview_error_class = classifyError(error);
        }
      }
      executed += 1;
      rec.verified_at = new Date().toISOString();
      stdout(`[${executed}] ${url} -> prod=${rec.status}${previewOrigin ? ` preview=${rec.preview_status}` : ""} ${rec.error_class || ""}`);
    } else {
      rec.verified_at = "NOT_RUN";
      stdout(`[-] ${url} -> NOT_RUN (not executed in this invocation)`);
    }
    outRows.push([url, rec.status, rec.redirect_chain, rec.final_url, rec.content_type, rec.response_time_ms, rec.canonical, rec.error_class,
      rec.preview_status, rec.preview_redirect_chain, rec.preview_final_url, rec.preview_content_type,
      rec.preview_response_time_ms, rec.preview_canonical, rec.preview_error_class, rec.verified_at]);
  }
  writeFileSync(output, toCsv(outRows));
  stdout("");
  stdout(`Wrote ${outRows.length - 1} rows to ${output} (executed=${executed}, NOT_RUN=${outRows.length - 1 - executed}).`);
  stdout("Unexecuted rows remain NOT_RUN; no HTTP result was invented.");
  return { executed, total: outRows.length - 1 };
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  await run();
}
