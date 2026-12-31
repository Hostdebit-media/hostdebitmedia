# Read-only HTTP release probe

The script \`scripts/check-release-http.mjs\` performs explicit HTTP GET checks and writes timestamped CSV and Markdown reports. It has no Cloudflare, D1, R2, DNS, or deployment integration.

## Scope

- Production: the 14 URLs missing from the 2026-12-31 Ubersuggest crawl, plus \`/search/\` and \`/rss.xml\`.
- Preview: \`/robots.txt\` only. The script deliberately does not request Preview page URLs because the Preview robots policy is \`Disallow: /\`.

## Run

Requires Node.js 20 or newer (built-in global \`fetch\` and \`AbortSignal.timeout\`).

\`\`\`sh
node scripts/check-release-http.mjs
\`\`\`

Optional overrides:

\`\`\`sh
node scripts/check-release-http.mjs \\
  --production https://hostdebitmedia.com \\
  --preview https://hostdebitmedia-preview.hdmd.workers.dev \\
  --output docs/release/evidence
\`\`\`

The script follows up to 10 redirects manually, records each hop, uses a 15-second timeout per request, and records status, final URL, response headers, HTML title/description/robots/canonical metadata, and whether Preview robots.txt disallows all paths.

## Output

Each run writes two new files under \`docs/release/evidence/\`:

- \`http-check-<timestamp>.csv\`
- \`http-check-<timestamp>.md\`

Reports are generated only when the script is run. No sample HTTP results are committed because no live run has been performed while preparing this script.

## Interpretation

- A successful response does not by itself prove browser rendering or file integrity.
- The script records the server's \`Content-Length\`; it does not claim that this header is always present or authoritative.
- Binary response bodies are consumed to complete the request, but their content is not stored.
- No credentials, cookies, authorization headers, forms, or write methods are used.
- The script is a targeted diagnostic probe, not a full site crawler or Lighthouse audit.
