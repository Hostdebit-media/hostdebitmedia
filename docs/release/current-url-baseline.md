# Reconstructed current-state URL baseline

Date: 2026-12-31 UTC
Repository: `Hostdebit-media/hostdebitmedia`
Branch: `feat/astro-content-collections`
Purpose: establish a new, evidence-labelled baseline because the original historical 81-URL crawl export is unavailable.
Scope boundary: public read-only discovery and repository documentation only. No Production Worker, D1, R2, DNS, secrets, or deployment changes.

## 1. Result and confidence

**Status: PARTIAL — not an exhaustive crawl and not a replacement for the historical 81-URL export.**

The available evidence supports:
- 22 explicit static sitemap paths in `src/pages/sitemap.xml.ts`.
- 43 published content snapshots, each intended to supply a dynamic public path through `src/pages/[...path].astro`.
- A previously recorded sitemap response with 65 URL entries in `docs/RESTORATION-MANIFEST.md`; this is historical Preview evidence, not a fresh Production sitemap fetch.
- 29 published download records according to `docs/MIGRATION-INVENTORY-2026-12-29.md`.
- The earlier restoration-manifest excerpt enumerated 28 keys; the read-only R2 listing on 2026-12-31 subsequently confirmed all 29 published D1 download keys. See Addendum 2026-12-31.
- 15 legacy download landing routes listed in the restoration manifest.
- Two known enabled 301 redirects.

The current Production `robots.txt` and `sitemap.xml` could not be fetched with the available web reader in this iteration (both returned an internal access error). Search-engine indexed page results and linked page reads were used only as a sample of current public content. The reader did not expose HTTP status codes, response headers, redirect chains, or complete inlink counts. Therefore this is not reported as a full HTTP crawl.

## 2. Static sitemap paths defined by the branch

The current source file `src/pages/sitemap.xml.ts` defines these 22 static paths:

| # | Path | Classification |
|---:|---|---|
| 1 | `/` | Homepage |
| 2 | `/software/` | Software archive |
| 3 | `/workflows/` | Workflow archive |
| 4 | `/templates/` | Template archive |
| 5 | `/topics/` | Topic index |
| 6 | `/topics/client-onboarding/` | Topic |
| 7 | `/topics/client-reporting/` | Topic |
| 8 | `/topics/content-approvals/` | Topic |
| 9 | `/templates/client-approval-workflow-tracker/` | Template detail |
| 10 | `/templates/client-intake/` | Template detail |
| 11 | `/templates/client-onboarding-questionnaire/` | Template detail |
| 12 | `/templates/client-onboarding/` | Template detail |
| 13 | `/templates/monthly-client-reporting/` | Template detail |
| 14 | `/about/` | Institutional |
| 15 | `/advertise/` | Institutional |
| 16 | `/contact/` | Institutional |
| 17 | `/disclosures/` | Institutional |
| 18 | `/editorial-policy/` | Institutional |
| 19 | `/how-we-test/` | Institutional |
| 20 | `/newsletter/` | Newsletter |
| 21 | `/newsletter/privacy/` | Newsletter privacy |
| 22 | `/start-here/` | Navigation / onboarding |

These are source-defined paths. The sitemap generator adds the 43 published content snapshot paths to a Map keyed by path, so duplicates are de-duplicated. The actual generated sitemap count must be fetched and parsed to confirm the final unique set.

## 3. Published content snapshots

The migration inventory and `migration/source-content/README.md` document 43 published snapshots. The catch-all route `src/pages/[...path].astro` generates a page for each published snapshot's `content.full_path`, except the homepage, which has a dedicated implementation.

| Source population | Count | Route-generation evidence | Remaining verification |
|---|---:|---|---|
| Published D1 source snapshots | 43 | `migration/source-content/README.md`, `docs/MIGRATION-INVENTORY-2026-12-29.md`, `src/lib/content.ts`, `src/pages/[...path].astro` | Export all 43 exact `full_path` values into a row-level manifest; check each live URL and Preview URL, canonical, robots, title, status, and inlinks. |

The earlier migration report records 43/43 Preview content routes returning HTTP 200 and passing title, H1, meta description, canonical and Preview noindex checks on 2026-12-31. These are prior recorded results, not rerun in this iteration.

The source repository API read available in this iteration did not expose the directory listing of all 43 JSON filenames or their individual `full_path` values. No article path is invented here.

## 4. Current public-page sample

The following pages were readable through the public web reader during this iteration. This proves page content was discoverable/readable to that reader, not a specific HTTP status or complete availability:

| Path | Observation |
|---|---|
| `/` | Homepage content and navigation read |
| `/about/` | Institutional page read |
| `/advertise/` | Institutional page read |
| `/contact/` | Contact page read |
| `/editorial-policy/` | Editorial policy read |
| `/software/` | Software archive read |
| `/workflows/` | Workflow archive read |
| `/templates/` | Template archive read |
| `/start-here/` | Start-here page read |
| `/newsletter/` | Newsletter page read |
| `/topics/client-onboarding/` | Topic page read; links to six workflow guides and three software guides |
| `/topics/client-reporting/` | Topic page read; links to workflow and software guides |
| `/topics/content-approvals/` | Topic page read; links to workflow and software guides |
| `/templates/client-onboarding/` | Template detail read |
| `/templates/client-approval-workflow-tracker/` | Template detail read |
| `/software/seo-client-reporting-tools/` | Software guide read |

This is a sample of 16 URLs, not a bounded exhaustive crawl. The pages expose additional internal article links; those link targets need to be harvested and visited in a real crawler run.

## 5. Download inventory: records, objects and routes are separate populations

The migration inventory and the current read-only D1 query both show 29 published download records. The current R2 object listing confirms all 29 exact keys and the route handler contains all 29 IDs; see Addendum 2026-12-31.

### 5.1 Earlier object-key excerpt (28; superseded by Addendum 2026-12-31)

| # | R2 key |
|---:|---|
| 1 | `downloads/agency-operations-toolkit-v2.xlsx` |
| 2 | `downloads/agency-reporting-workload-tco-v1.csv` |
| 3 | `downloads/agency-workflow-sql-reference-tests-v1.csv` |
| 4 | `downloads/agency-operations-calculators-v1.html` |
| 5 | `downloads/agency-reporting-cost-calculator-v1.html` |
| 6 | `downloads/website-content-checklist-template-v1.xlsx` |
| 7 | `downloads/agency-acceptance-gate-tests.csv` |
| 8 | `downloads/agency-onboarding-trigger-tests.csv` |
| 9 | `downloads/client-approval-tracker-v1.csv` |
| 10 | `downloads/client-approval-tracker-v2.csv` |
| 11 | `downloads/client-intake-form-template-v2.txt` |
| 12 | `downloads/client-intake-v1.txt` |
| 13 | `downloads/client-onboarding-email-template-v1.txt` |
| 14 | `downloads/client-onboarding-questionnaire-v1.txt` |
| 15 | `downloads/client-onboarding-questionnaire-v2.txt` |
| 16 | `downloads/client-sign-off-template-v1.txt` |
| 17 | `downloads/client-welcome-packet-template-v1.txt` |
| 18 | `downloads/digital-agency-client-intake-form-v2.txt` |
| 19 | `downloads/digital-agency-client-intake-v1.txt` |
| 20 | `downloads/hostdebitmedia-agency-reporting-dashboard-v1.html` |
| 21 | `downloads/hostdebitmedia-reporting-evaluation-protocol-v1.txt` |
| 22 | `downloads/hostdebitmedia-reporting-workload-reference-v1.sql` |
| 23 | `downloads/hostdebitmedia-reporting-workload-tco-v1.csv` |
| 24 | `downloads/monthly-client-reporting-checklist-v2.txt` |
| 25 | `downloads/monthly-client-reporting-v1.txt` |
| 26 | `downloads/onboarding-v1-1.xlsx` |
| 27 | `downloads/planable-recurpost-cost-scenarios.csv` |
| 28 | `downloads/website-content-checklist-template-v1.txt` |

**Superseded:** the read-only R2 object listing on 2026-12-31 confirms the full set of 29 keys; the complete D1-to-handler-to-R2 matrix is saved in `docs/release/evidence/step-02-download-object-matrix-2026-12-31.csv`.

### 5.2 Legacy download landing routes listed (15)

| # | Public route | Candidate/source mapping in restoration manifest | Mapping state |
|---:|---|---|---|
| 1 | `/downloads/agency-operations-toolkit-v2/` | `agency-operations-toolkit-v2.xlsx` | Candidate listed |
| 2 | `/downloads/client-intake-form-v2/` | `client-intake-form-template-v2.txt` or `digital-agency-client-intake-form-v2.txt` | Ambiguous source key |
| 3 | `/downloads/client-onboarding-questionnaire-v2/` | `client-onboarding-questionnaire-v2.txt` | Candidate listed |
| 4 | `/downloads/onboarding-checklist-v1/` | `onboarding-v1-1.xlsx` | Candidate listed |
| 5 | `/downloads/client-intake-form-v1/` | `digital-agency-client-intake-v1.txt` or `client-intake-v1.txt` | Ambiguous source key |
| 6 | `/downloads/client-onboarding-questionnaire-v1/` | `client-onboarding-questionnaire-v1.txt` | Candidate listed |
| 7 | `/downloads/monthly-client-reporting-v2/` | `monthly-client-reporting-checklist-v2.txt` | Candidate listed |
| 8 | `/downloads/monthly-client-reporting-v1/` | `monthly-client-reporting-v1.txt` | Candidate listed |
| 9 | `/downloads/client-approval-tracker-v2/` | `client-approval-tracker-v2.csv` | Candidate listed |
| 10 | `/downloads/client-approval-tracker-v1/` | `client-approval-tracker-v1.csv` | Candidate listed |
| 11 | `/downloads/agency-operations-calculators-v1/` | `agency-operations-calculators-v1.html` | Candidate listed |
| 12 | `/downloads/agency-reporting-cost-calculator-v1/` | `agency-reporting-cost-calculator-v1.html` | Candidate listed |
| 13 | `/downloads/agency-operations-calculator-tests-v1/` | `agency-operations-calculator-tests-v1.csv` | Candidate not present in 28-key list |
| 14 | `/downloads/agency-reporting-workload-tco-v1/` | `hostdebitmedia-reporting-workload-tco-v1.csv` | Candidate listed |
| 15 | `/downloads/independent-agency-workflow-test-results-v1/` | `independent-agency-workflow-test-results-v1.csv` | Candidate not present in 28-key list |

The restoration manifest separately records 15 download routes returning HTTP 200 and expected headers on Preview at the time of that test. It also notes that only 15 routes are in that legacy route subset; this is not evidence that all 29 D1 download records correspond to 29 public landing routes.

### 5.3 Additional download-linked routes observed on public pages

Current topic pages and template detail pages link to download actions, including the V2 toolkit and original editions. These are file/action links; they must not be counted as landing routes without capturing the actual href and response behavior. The full href-to-object mapping remains to be harvested.

## 6. Known enabled redirects

| Source | Target | Expected status | Evidence | Fresh test |
|---|---|---:|---|---|
| `/favicon.ico` | `/favicon.svg` | 301 | `docs/MIGRATION-INVENTORY-2026-12-29.md` | Not run |
| `/feed/` | `/rss.xml` | 301 | `docs/MIGRATION-INVENTORY-2026-12-29.md` | Not run |

This is the known redirect subset, not proof that no other redirects exist.

## 7. Non-page and framework routes — do not count as public content URLs

The existing route inventory also lists API endpoints (`/api/contact`, newsletter subscribe/confirm, partnerships), media delivery routes, dynamic download route handling, and Astro framework routes. These require separate classification and method-aware tests. They must not be mixed into the count of indexable HTML pages.

## 8. Sitemap and crawl evidence gaps

1. Production `/robots.txt`, `/sitemap.xml`, `/sitemap_index.xml`, and `/wp-sitemap.xml` were attempted via the available web reader; the requests returned internal access errors. No live XML was parsed in this iteration.
2. The source sitemap implementation has 22 static paths and merges 43 published snapshot paths. A previous restoration manifest reports a 65-entry Preview sitemap, but a current Production sitemap fetch is still required.
3. The public reader could open the 16 sample pages above, but it did not expose HTTP status, response headers, redirect chain, canonical, robots, or full inlinks for every URL.
4. The repository API calls used here could read the snapshot README and application source but did not provide a directory listing or row-level export of the 43 snapshot paths.
5. The D1 download count is 29; the accessible object-key enumeration contains 28 keys, and the 15-route manifest contains two candidate filenames absent from that 28-key list plus one ambiguous mapping. Reconcile from authoritative read-only inventories.
6. No full current-state crawl artifact was generated or saved by this iteration.

## 9. Required completion actions

1. Obtain a machine-readable row-level export of the 43 `content.full_path` values from the repository snapshot files or an authorized source export.
2. Retrieve the current Production sitemap and robots file using a reliable direct HTTP client/crawler, parse all sitemap indexes/children, normalize URLs without losing the original spelling, and record the retrieval timestamp.
3. Run a bounded read-only crawl of the public domain from sitemap URLs and internal links. Capture status, final URL, redirect chain, canonical, robots, title, H1, content type, and inlink count.
4. Export all 29 download records and reconcile record ID → public landing route → exact object key → filename → MIME → size/checksum. Identify the missing 29th key and resolve ambiguous mappings.
5. Re-test the two known redirects and discover any additional redirect chains.
6. Compare all discovered Production URLs with Preview routes and document each as matched, redirected, intentionally excluded (with reason), or unresolved.
7. Save raw crawl/sitemap outputs and generated CSV/JSON matrix under `docs/release/evidence/`. Mark Step 02 DONE only after the full current baseline has row-level evidence and all unexplained route gaps are resolved.

## 10. Safety boundary

No Production Worker, D1, R2, Preview R2, DNS, secrets, or production configuration was changed. No redirect was created or changed. No deployment, merge, or PR state change was performed.


## Addendum 2026-12-31 — 81-row export and authoritative read-only joins

### 1. Provided URL export

The owner-provided file `Markdown collé.md` contains 81 URL rows and 81 unique URL strings. This is treated as a **current URL export dated 2026-12-31**, not as the missing original 2026-12-29 historical crawl. Category counts:

| Category | URLs |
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

The complete row-level matrix, preserving URL, last-modified timestamp and priority, is stored in `docs/release/evidence/step-02-url-matrix-2026-12-31.csv`. Each row includes the source match and explicitly states that HTTP status verification was not run.

### 2. Snapshot and static-route reconciliation

- All **43/43** JSON snapshot files under `migration/source-content/` were read through the repository Git tree/blob API. Their exact `content.full_path` values are all present in the 81-row export.
- The Astro sitemap source declares **22 static paths**. **21/22** appear in the provided export; `/topics/` is the sole static path absent from it.
- The 81-row export also contains `/rss.xml`, which is a documented RSS endpoint but is not in the `staticPaths` array in `src/pages/sitemap.xml.ts`.
- The provided export is therefore not identical to the sitemap generated by the current Astro source: it omits `/topics/` and includes RSS plus 16 download endpoint URLs.

### 3. Download reconciliation — D1, handler and R2

Read-only D1 query: 29 published records. Read-only R2 listing of `hdmedia-media-production` under `downloads/`: 29 objects. The exact key sets match **29/29**, with no missing or extra R2 keys. The handler `src/pages/downloads/[slug].ts` contains **29/29** corresponding IDs. All 29 R2 object sizes match the expected sizes declared in the route handler. No object was read, copied, modified or deleted; R2 ETags are recorded as opaque provider ETags, not asserted to be SHA-256 checksums.

All **16/16** download slugs in the 81-row export have a matching published D1 record, handler entry and R2 object. The other **13** published D1 records are outside the provided 81-row export:

- `agency-acceptance-gate-tests-v1`
- `agency-onboarding-trigger-tests-v1`
- `agency-operations-calculator-tests-v1`
- `agency-operations-toolkit-v2`
- `agency-reporting-workload-tco-v1`
- `agency-workflow-sql-reference-tests-v1`
- `client-approval-tracker-v1`
- `client-approval-tracker-v2`
- `digital-agency-client-intake-v1`
- `independent-agency-workflow-test-results-v1`
- `onboarding-checklist-v1`
- `planable-recurpost-cost-scenarios-v1`
- `website-content-checklist-xlsx-v1`

Their absence from this URL export does not prove that they are broken or unused; several are attached to template/article pages, and some have no `landing_path` value. Their public link discovery and runtime response checks remain open.

### 4. R2 metadata MIME differences

The R2 object listing reports a generic `application/octet-stream` for **11** objects, while the D1/route-handler MIME values are more specific. The affected records are:

- `agency-operations-toolkit-v2` — `application/vnd.openxmlformats-officedocument.spreadsheetml.sheet` in D1/handler; `application/octet-stream` in R2 metadata.
- `agency-reporting-dashboard-v1` — `text/html; charset=utf-8` in D1/handler; `application/octet-stream` in R2 metadata.
- `agency-reporting-evaluation-protocol-v1` — `text/plain; charset=utf-8` in D1/handler; `application/octet-stream` in R2 metadata.
- `agency-reporting-workload-sql-v1` — `text/plain; charset=utf-8` in D1/handler; `application/octet-stream` in R2 metadata.
- `agency-reporting-workload-tco-v1` — `text/csv; charset=utf-8` in D1/handler; `application/octet-stream` in R2 metadata.
- `client-approval-tracker-v2` — `text/csv; charset=utf-8` in D1/handler; `application/octet-stream` in R2 metadata.
- `client-intake-form-v2` — `text/plain; charset=utf-8` in D1/handler; `application/octet-stream` in R2 metadata.
- `client-onboarding-questionnaire-v2` — `text/plain; charset=utf-8` in D1/handler; `application/octet-stream` in R2 metadata.
- `digital-agency-client-intake-v2` — `text/plain; charset=utf-8` in D1/handler; `application/octet-stream` in R2 metadata.
- `independent-agency-workflow-test-results-v1` — `text/csv; charset=utf-8` in D1/handler; `application/octet-stream` in R2 metadata.
- `monthly-client-reporting-v2` — `text/plain; charset=utf-8` in D1/handler; `application/octet-stream` in R2 metadata.

This is a metadata difference, not yet a demonstrated public response defect: the download handler explicitly sets the response `Content-Type` from its D1-backed `resource.mime`. No HTTP response was obtained in this iteration to prove the emitted header.

### 5. Redirects and runtime evidence

The current read-only D1 query confirms two enabled permanent redirects: `/favicon.ico → /favicon.svg` (301) and `/feed/ → /rss.xml` (301). No live redirect-chain request was completed. Direct web-reader attempts for Production `/sitemap.xml`, `/robots.txt` and representative Preview routes returned access errors. Consequently, status codes, final URLs, canonical tags, robots directives, response headers and inlink counts remain unverified in this iteration.

### 6. Status and safety boundary

The 81-row **source-to-code/data reconciliation** is complete for the supplied export: 43 snapshot matches, 21 static-route matches, one documented RSS route and 16 download matches. The overall GO-loop Step 02 remains **IN_PROGRESS**, not DONE, until a reliable HTTP crawl validates all 81 URLs and the 13 additional download records/embedded links are classified. The original 2026-12-29 historical crawl export remains unavailable.

All D1 and R2 operations in this iteration were read-only SELECT/list operations. No D1 or R2 object was modified; no Worker, DNS, secret, deployment, PR, merge or Production configuration was changed.
