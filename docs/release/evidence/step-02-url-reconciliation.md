# Step 02 — Réconciliation des 81 URL (source historique indisponible ; inventaire actuel de remplacement)

Date: 2026-12-31 (UTC)
Repository: Hostdebit-media/hostdebitmedia
Working branch: `feat/astro-content-collections`
Scope: read-only discovery. No Production, D1, R2, DNS, Worker, or PR changes.

## Outcome

**Historical-source status: BLOCKED. Current-state fallback status: IN_PROGRESS.** The original 2026-12-29 historical crawl export was not found in the accessible repository or GitHub Actions artifacts. The owner later supplied a separate 81-row current URL export, which is reconciled in the addendum below. This does not restore historical provenance or prove HTTP-level parity.

## Reproducible discovery evidence

1. GitHub recursive tree request:
   `GET /repos/Hostdebit-media/hostdebitmedia/git/trees/feat/astro-content-collections?recursive=1`
   returned `truncated=false`, 163 tree entries (136 blobs at the later inspection point). No crawl export, Screaming Frog export, CSV/JSON/TXT URL list, or historical crawl artifact file was present. Candidate filenames were searched using patterns for `crawl`, `screaming`, `frog`, `export`, `url`, `redirect`, and `route`; only documentation inventories and the sitemap source matched, not a raw crawl export.

2. GitHub Actions artifacts request:
   `GET /repos/Hostdebit-media/hostdebitmedia/actions/artifacts?per_page=100`
   returned `total_count=0` and an empty `artifacts` array.

3. GitHub Actions workflow runs request:
   `GET /repos/Hostdebit-media/hostdebitmedia/actions/runs?per_page=100`
   returned 527 total runs. The 100 most recent runs and pages 2–6 were inspected. The only workflow names returned were `Validate Astro application` and `Deploy isolated Cloudflare preview`; no crawl/export workflow was present in the inspected history. This is not proof that no external crawler was ever run.

4. Repository code search was run for:
   - `41e73c84-f301-4457-a4f0-5b056e4e975e`
   - `81 URL`
   - `Screaming Frog`
   - `crawl export`
   - `historical crawl`
   - `url inventory`
   
   All six searches returned zero matching results. Code search is not a substitute for a full history/artifact archive.

5. Existing repository documentation explicitly records the missing source:
   - `docs/ROUTES-INVENTORY.md`: says it is not the complete 81-URL historical reconciliation and the original crawl export is required.
   - `docs/RESTORATION-MANIFEST.md`: references a Production crawl dated 2026-12-29 with job identifier `41e73c84-f301-4457-a4f0-5b056e4e975e`, but does not contain the 81-URL list or the crawl output.
   - `docs/MIGRATION-INVENTORY-2026-12-29.md`: contains 43 published content records, 29 download records, and two enabled redirect records, and explicitly recommends a live crawl/URL comparison. It is not the original crawl export.
   - `migration/source-content/README.md`: confirms 43 published content snapshots, not a full database or crawl export.

6. A public sitemap fetch at `https://hostdebitmedia.com/sitemap.xml` was attempted through the available web reader and returned an internal access error. Therefore no current Production sitemap URL set was extracted in this iteration.

## Evidence-only partial matrix

This is deliberately an aggregate partial matrix, not a fabricated 81-row reconciliation.

| Source population | Count | Evidence available | Preview/target status evidence | Canonical / redirect / inbound-link evidence | Reconciliation status |
|---|---:|---|---|---|---|
| Published content snapshots | 43 | Exact `full_path` fields exist in 43 JSON snapshots under `migration/source-content/`; migration inventory describes the 43 records. | Existing migration inventory records 43/43 Preview routes HTTP 200 and title/H1/meta/canonical/noindex checks on 2026-12-31. This was a prior recorded test, not a fresh request in this iteration. | Snapshot fields include canonical and robots metadata; no full old-URL inbound-link matrix is present in this iteration's evidence. | Partial only; cannot establish membership in historical 81 set. |
| Published download records | 29 | D1 inventory count and download object metadata described in `docs/MIGRATION-INVENTORY-2026-12-29.md`. | Prior Preview workflow evidence records 29/29 download routes checked; restoration manifest also records 15 legacy routes separately. | Landing paths and embedded references exist in source data, but no 81-URL redirect/canonical/inbound-link matrix is present. | Partial only; cannot establish membership in historical 81 set. |
| Restored template routes | 5 | Exact paths listed in `docs/RESTORATION-MANIFEST.md`: `/templates/client-approval-workflow-tracker/`, `/templates/client-intake/`, `/templates/client-onboarding-questionnaire/`, `/templates/client-onboarding/`, `/templates/monthly-client-reporting/`. | Manifest records HTTP 200 on Preview on 2026-12-30. | Manifest says five template routes are in sitemap; no complete source crawl canonical/inbound-link records included. | Partial only; source crawl population cannot be confirmed. |
| Enabled redirect records | 2 | Migration inventory records `/favicon.ico → /favicon.svg` and `/feed/ → /rss.xml`, both configured as 301. | No fresh status/chain test performed in this iteration. | Redirect targets are documented; inbound-link counts and canonical destination checks are not provided. | Known redirect records only; not proof of complete redirect inventory. |
| Other institutional, navigation, topic and utility routes | Not enumerated as historical set | Partial route names are listed in `docs/ROUTES-INVENTORY.md`. | Route inventory does not provide per-route HTTP status, canonical, or inbound-link evidence. | Not available as a complete joined matrix. | Unreconciled. |

**Important:** These groups are not summed to 81. Their membership may overlap, and their source populations are not proven to be the exact historical crawl population.

## Exact blocker

The missing item is the original Production crawl output/list of 81 URLs (ideally the complete crawler export with source URL, response code, redirect target, canonical, indexability, inlinks, and crawl timestamp), or a recoverable artifact/export from the referenced 2026-12-29 crawl job `41e73c84-f301-4457-a4f0-5b056e4e975e`.

The job identifier is present only as a reference in the restoration manifest. No corresponding export or artifact was found in the repository tree or GitHub Actions artifact listing. The public Production sitemap reader was also inaccessible. Without the source URL set, it is impossible to identify the exact 81 rows or prove completeness.

## Unblock requirements

1. Supply or restore the original crawl export for the referenced 2026-12-29 job, or an equivalent authoritative archive containing the same 81 source URLs.
2. If the crawler export was stored outside GitHub, retrieve it from that authorized source and attach it to the project/repository evidence area.
3. Validate that the source file contains exactly 81 distinct normalized source URLs; preserve original URL spelling/trailing slash as a separate column.
4. Crawl each source URL and corresponding Preview target; capture status, redirect chain, canonical, indexability, title, and inbound-link count.
5. Produce the complete 81-row matrix with explicit outcomes: preserved, redirected with justification, intentionally retired with approval, or unresolved.
6. Re-run the matrix after any route fixes. Mark Step 02 DONE only when all 81 rows have evidence and no unexplained missing/broken route remains.

## Safety boundary

No Production Worker, Production D1, Production R2, Preview R2, DNS, or production configuration was modified. No redirect was created or changed. No URL was invented. Production approval remains false.


## Owner confirmation (2026-12-31)

The project owner explicitly confirmed in the conversation that they do not possess the original historical 81-URL export. This confirms that supplying the original file from the owner's current possession is not an available unblock path. It does not prove that no copy exists in any external system or third-party account. Step 02 therefore remains BLOCKED under the requested acceptance rule.

A possible separately authorized fallback would be to build a **new current-state URL inventory** from the accessible Production sitemap, public internal-link crawl, existing 43 content snapshots, 29 download records, known templates, and redirect configuration. Such an inventory could support a new baseline and identify current route gaps, but it must be labelled a reconstructed/current-state baseline and must not be represented as the historical 81-URL list or as proof of historical parity.


## Reconstructed current-state baseline iteration (2026-12-31)

Owner authorized the fallback method: build a new current-state baseline from public sitemap/crawl evidence, the 43 content snapshots, the 29 download records, and known redirects. This does not restore or prove the original historical 81-URL set.

Created `docs/release/current-url-baseline.md` (commit `5a92961db149c9ebbe93a042f99fe4a67b554ba4`). It records:
- 22 static sitemap paths defined in `src/pages/sitemap.xml.ts`.
- 43 published content snapshots described by the migration inventory and snapshot README; row-level full_path extraction is still unavailable through the repository file reads used here.
- 16 current public URLs readable through the public web reader, with explicit limitation that this reader did not expose HTTP status, headers, redirect chain, canonical, robots, or complete inlinks.
- 29 D1 download records claimed by the migration inventory versus only 28 distinct object keys enumerated in the accessible restoration manifest text. This discrepancy is unresolved.
- 15 legacy download landing routes in the restoration manifest, including ambiguous candidate mappings and two route candidates whose filenames do not appear in the 28-key enumeration.
- Two known enabled 301 redirects: `/favicon.ico` → `/favicon.svg` and `/feed/` → `/rss.xml`; no fresh redirect tests were performed.
- Production `robots.txt` and sitemap endpoint reads via the web reader returned internal access errors; no live Production XML sitemap was parsed.

Evidence classification:
- The 16 public pages are "reader-accessible sample", not a complete crawl or verified HTTP 200 set.
- The 22 static paths are source-defined, not freshly fetched Production sitemap entries.
- The prior recorded 65-entry sitemap is historical Preview evidence, not a current Production count.
- No URL count is represented as a complete 81-row historical or current-state set.

Step 02 remains incomplete. The fallback baseline has been created, but a reliable live sitemap fetch, full link crawl, row-level 43-path export, complete 29-record/object reconciliation, and Preview matching are still required before Step 02 can be marked DONE.

No Production Worker, D1, R2, Preview R2, DNS, secrets, or production configuration was modified. No deployment, merge, redirect mutation, or PR state change was performed.


## Addendum — owner-provided 81-row current URL export (2026-12-31)

The owner supplied `Markdown collé.md`. It contains **81 URL rows, 81 unique URL strings**. It is a current export dated 2026-12-31, not the missing original 2026-12-29 crawl artifact. The exact rows, timestamps and priorities are preserved in `docs/release/evidence/step-02-url-matrix-2026-12-31.csv`.

### Reconciliation results

- 43/43 source snapshot `content.full_path` values are present in the export.
- 21/22 static paths in `src/pages/sitemap.xml.ts` are present. The missing static path is `/topics/`.
- The export includes `/rss.xml`, which is a documented RSS route but is not part of the sitemap source's `staticPaths` array.
- 16/16 download URLs in the export map to a published D1 download record, a handler entry in `src/pages/downloads/[slug].ts`, and an exact R2 object key.
- The read-only D1 query returned 29 published downloads; the read-only Production R2 listing returned 29 objects. D1 key set = R2 key set (29/29); all 29 handler IDs exist; all 29 object sizes match handler expectations. Detailed row-level join: `docs/release/evidence/step-02-download-object-matrix-2026-12-31.csv`.
- 13 additional D1 download IDs are not represented as /downloads/ URLs in the supplied export. They are not classified as broken solely because they are absent from that export.
- 11 R2 objects have generic `application/octet-stream` metadata while D1/handler MIME is more specific. The handler sets the response Content-Type from D1, but actual HTTP headers were not verified.
- Current D1 confirms the two enabled 301 redirects `/favicon.ico → /favicon.svg` and `/feed/ → /rss.xml`; no redirect-chain HTTP test was run.

### Category totals

| Category | Count |
|---|---:|
| homepage | 1 |
| rss | 1 |
| topic | 3 |
| software | 21 |
| workflow | 24 |
| template | 6 |
| onboarding | 1 |
| newsletter | 2 |
| institutional | 6 |
| download | 16 |
| **Total** | **81** |

### Remaining blocker

The direct Production sitemap and robots endpoints, plus representative Preview routes, remained inaccessible through the available web reader. No reliable direct HTTP crawler was available in this iteration. HTTP status, redirect chain, canonical, robots, response MIME/headers and inbound-link count are therefore **not verified**. The matrix is a source/data reconciliation, not a completed runtime crawl. Keep Step 02 `IN_PROGRESS` until these checks are performed. The original historical 81-URL export remains unavailable.

Safety: D1 and R2 were queried read-only; no writes, copies, deletes, Worker changes, deployment, merge or PR state change occurred.

## Addendum — blocker-resolution round re-validation (2027-01-01)

Branch `arena/f3cb2cd1-hostdebitmedia`. Read-only re-validation of the owner-provided
81-row current URL export (`step-02-url-matrix-2026-12-31.csv`, 81 data rows, 81 unique
URL strings, every row `http_status_verification=NOT_RUN`) against the current release
candidate build. The original 2026-12-29 historical crawl export remains **BLOCKED**
(owner-confirmed unavailable on 2026-12-31); this addendum updates the *replacement
baseline* only and makes no historical-parity claim.

Re-verified this session (source-level, no HTTP tests):

1. **43/43** snapshot `content.full_path` values are present in the 81-row export
   (recomputed from `migration/source-content/*.json` against the matrix CSV).
2. **16/16** download URLs in the export map to published D1 records, handler entries
   in `src/pages/downloads/[slug].ts` and exact R2 object keys
   (`step-02-download-object-matrix-2026-12-31.csv`).
3. The candidate sitemap now has **66 unique locs** (1 homepage, 21 `/software/`,
   24 `/workflows/`, 6 `/templates/`, 4 `/topics/`, 10 institutional/static),
   re-counted from the current build.
4. Delta vs the export, explained: `/cookies/` and `/topics/` were **added to the
   sitemap after the export was taken** (P0 sitemap fix and topics-index fix), so they
   appear in the candidate sitemap but not in the 81-row export. Both are *additions*,
   not regressions; no export row was lost.
5. `/rss.xml` remains a documented route outside the sitemap source (unchanged from the
   previous addendum).
6. The candidate sitemap intentionally contains no `/downloads/` URLs; the 16 download
   landing URLs in the export are reachable handler routes
   (`dist/_routes.json` serves them dynamically), not sitemap-listed pages.

Status: replacement baseline **validated and current** as of this addendum; historical
81-URL reconciliation remains **BLOCKED BY EXTERNAL REQUIREMENT** (original export
unavailable; owner-confirmed). No URL was invented; no HTTP status, redirect or
canonical claim was made from source-level inspection.

## Addendum — HTTP validation procedure prepared, not executed (2027-01-01, round 2)

`scripts/validate-url-matrix.mjs` is committed and ready to run in an authorized
environment. It performs **read-only GET requests only** (no form submissions, no
authentication, no cookies) against all 81 rows of
`step-02-url-matrix-2026-12-31.csv`, recording per row: exact URL, HTTP status,
redirect chain and final destination, content type, response time (ms), canonical
URL extracted from the final HTML when present, error classification
(DNS/TLS/TIMEOUT/NETWORK/REDIRECT_LOOP/HTTP_4XX/HTTP_5XX), and the same set
against an authorized Preview origin via `--preview`.

Design guarantees, verified with a limited `--limit 2` self-test in the
preparation environment (requests blocked by that environment's egress policy and
honestly recorded as errors; committed output remains absent):

- Every one of the 81 rows always appears in the output file; rows not processed
  keep `NOT_RUN` in every result column. No HTTP status, redirect or canonical
  value is ever synthesized.
- Default output path `docs/release/evidence/step-02-url-http-validation.csv`
  must only be committed with real, executed results.
- A Preview deployment is NOT required or triggered by this script; the Preview
  column activates only when an authorized Preview origin is passed explicitly.

Execution remains BLOCKED BY EXTERNAL REQUIREMENT: this environment has no
network route to `hostdebitmedia.com` and no authorized Preview origin; running
the matrix is a human/authorized-session step.
