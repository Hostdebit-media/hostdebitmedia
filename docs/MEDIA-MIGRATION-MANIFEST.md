# Media and download migration manifest

**Source audited:** Cloudflare D1 database `hdmedia-production` and R2 bucket `hdmedia-media-production`  
**Audit date:** 2026-12-29  
**Mode:** read-only inventory; no production objects, records, headers, or review states changed.  
**Target repository:** `Hostdebit-media/hostdebitmedia`

## 1. Migration rules

1. Preserve every published content path and every published download landing path exactly.
2. Treat D1 `media` and `downloads` records as the authoritative metadata inventory for this migration; treat R2 as the object store.
3. Do not infer approval from object existence, file naming, or an editorial credit string.
4. Preserve pending and unreviewed image states in migration metadata. Do not silently promote them to approved.
5. Use the D1 MIME value as the intended response `Content-Type` in the rebuilt delivery layer, then validate actual browser download behavior. Do not rewrite production R2 metadata as part of this migration.
6. Preserve download IDs, R2 keys, filenames, versions, publication dates, and landing paths. Do not rename R2 objects.
7. Keep the original R2 key in migration metadata even if the new site uses a different public URL or delivery route.

## 2. Reconciliation results

| Inventory | D1 records | R2 objects | Result |
|---|---:|---:|---|
| Editorial media | 48 | 49 under `editorial/` | All 48 D1 primary keys exist; one additional fallback object |
| Downloads | 29 | 29 under `downloads/` | All 29 D1 keys exist |
| Total R2 objects | — | 78 | 49 editorial + 29 downloads |

- All 48 `media` rows match their corresponding `media_assets` rows on R2 key and byte count.
- All 48 primary media objects match the D1 byte count.
- No D1-referenced media or download object is missing.
- The additional editorial object is `editorial/a19399b0-5971-40d6-abcb-1d53f25d7171/fallback.webp`.
- The Content Snare media row points to the `original` object and its fallback key is present in D1, but the object itself has no review record. Keep this asset on hold pending visual/provenance review.

### Preview verification completed (2026-12-31)

- Re-copied all 29 download objects to Preview using their exact original D1/R2 keys; Preview contains exactly 29 objects under `downloads/`.
- SHA-256 comparison of production source bytes and Preview target bytes: 29/29 identical; no mismatches.
- All 29 public download routes passed live Preview HTTP checks: HTTP 200, expected MIME, original download filename, `Content-Disposition: attachment`, `X-Content-Type-Options: nosniff`, and expected byte count.
- All three XLSX payloads passed ZIP signature checks.
- Two static HTML files that shadowed the secured download handler were removed from `public/downloads/`; their original payloads remain in Preview R2 and are served as attachments.
- Automated same-origin crawl: 94 routes visited, zero broken routes.
- Validation and Preview deployment succeeded on commit `ac904f360b38cbf7194324c2f2f579bf66ecb7ef`.
- Preview-only cleanup removed eight obsolete duplicate download keys; the production bucket was not modified.

### Preview copy completed (2026-12-30)

- Created a separate R2 bucket `hdmedia-media-preview` in WEUR. The Preview Worker uses the `MEDIA` binding to this bucket; it has no binding to the production R2 bucket.
- Copied the 37 approved images referenced by published revisions into the Preview bucket, preserving their exact R2 object keys.
- Verification: 37/37 objects present; byte counts and ETags match the production source objects; total 6,513,495 bytes (~6.51 MB).
- The Preview media endpoint was tested in-browser: 37/37 approved image URLs returned HTTP 200 with `image/png` and nonzero bodies. A representative image decoded at 1200×630.
- The five pending and one unreviewed published image references are not copied and return HTTP 404. This is intentional; do not expose them before review.
- Five additional primary media records are not referenced by the 43 published revisions, and the extra fallback object is not used by the approved public pages. Their migration remains out of scope until their usage is established.
- No production R2 objects, metadata, D1 rows, or review states were changed.

### Editorial media integrity verification (2026-12-31)

- Fresh R2 listing confirms 49 editorial objects in Production and 37 objects in Preview.
- All 37 Preview objects have exact matching Production keys and byte counts.
- SHA-256 comparison of source and Preview bytes: 37/37 identical; no mismatches.
- The 12 non-copied objects are accounted for as six published-page image exceptions (five pending review and one without a review record), five media records not referenced by the 43 published revisions, and one unreviewed fallback object.
- No pending or unreviewed media was copied into Preview. No Production object or review state was modified.

## 3. Image review exceptions

The following six published pages reference images that are not approved in the image-review registry:

| Published path | Media ID | R2 key suffix | Review state | Migration treatment |
|---|---|---|---|---|
| `/software/content-snare-alternatives/` | `a19399b0-5971-40d6-abcb-1d53f25d7171` | `original` | No review record | Hold; verify source, rights and whether the fallback is intended |
| `/software/planable-vs-recurpost/` | `7fba4228-765b-4a70-afa6-a8c4905cfa03` | `planable-vs-recurpost-hostdebitmedia.webp` | Pending | Preserve pending state |
| `/workflows/client-onboarding-email-template/` | `156263e2-735c-46b8-b148-0b39920e0d56` | `client-onboarding-email-template-hostdebitmedia.webp` | Pending | Preserve pending state |
| `/workflows/client-sign-off-template/` | `fc4b5963-7a54-41b9-b76c-bddadd83b27c` | `client-sign-off-template-hostdebitmedia.webp` | Pending | Preserve pending state |
| `/workflows/client-welcome-packet-template/` | `c2f80198-1747-49e3-bd8b-e5f95b559daf` | `client-welcome-packet-template-hostdebitmedia.webp` | Pending | Preserve pending state |
| `/workflows/website-content-checklist-template/` | `f924432d-2603-4082-a681-cc970c0c6521` | `website-content-checklist-template-hostdebitmedia.webp` | Pending | Preserve pending state |

The five pending records declare source `editorial-upload`, credit `Hostdebitmedia`, and usage rights `Original editorial graphic`; however, no reviewer or review timestamp is recorded. These fields are provenance claims, not a completed approval event.

### Image acceptance gate

Before final inclusion in the public rebuild:
- inspect the image bytes visually;
- confirm the image belongs to the corresponding article;
- establish ownership/licence evidence;
- record a migration-side decision (approved, replace, omit, or unresolved);
- retain the source ID, key, dimensions, MIME, byte count and checksum where available.

Do not change production review records to satisfy this gate.

## 3.1 Release disposition (2026-12-31)

**Decision for this reconstruction release: omit all six unapproved/unreviewed page images and the five unreferenced media records plus the unreviewed fallback object.**

- The six page references remain excluded from the Preview R2 bucket; their pages must not depend on those assets for successful rendering or SEO metadata.
- The five pending review records are not promoted to approved. No ownership or licence conclusion is inferred from their metadata.
- The Content Snare image with no review record and its fallback remain excluded.
- The five media records not referenced by the 43 published revisions remain excluded as unused migration inventory.
- The unreviewed fallback object remains excluded.
- No Production D1 review state or Production R2 object is changed.
- Reconsider an asset only in a later content release after visual relevance and usage rights are independently established.

This is an explicit **omit-from-release** disposition, not an approval. The current rebuild is not blocked on these excluded assets.

## 4. Download manifest

All 29 download records have a matching R2 object and a non-null `published_at` value.

| Download ID | R2 key | Download filename | Version | Landing path |
|---|---|---|---:|---|
| `agency-acceptance-gate-tests-v1` | `downloads/agency-acceptance-gate-tests.csv` | `agency-acceptance-gate-tests.csv` | 1.0 | `/workflows/client-sign-off-template/` |
| `agency-onboarding-trigger-tests-v1` | `downloads/agency-onboarding-trigger-tests.csv` | `agency-onboarding-trigger-tests.csv` | 1.0 | `/workflows/client-onboarding-email-template/` |
| `agency-operations-calculator-tests-v1` | `downloads/agency-operations-calculator-tests-v1.csv` | `hostdebitmedia-agency-operations-calculator-tests-v1.csv` | 1.0 | — |
| `agency-operations-calculators-v1` | `downloads/agency-operations-calculators-v1.html` | `hostdebitmedia-agency-operations-calculators-v1.html` | 1.0 | — |
| `agency-operations-toolkit-v2` | `downloads/agency-operations-toolkit-v2.xlsx` | `hostdebitmedia-agency-operations-toolkit-v2.xlsx` | 2.0 | `/templates/client-onboarding/` |
| `agency-reporting-cost-calculator-v1` | `downloads/agency-reporting-cost-calculator-v1.html` | `hostdebitmedia-agency-reporting-cost-calculator-v1.html` | 1.0 | — |
| `agency-reporting-dashboard-v1` | `downloads/hostdebitmedia-agency-reporting-dashboard-v1.html` | `hostdebitmedia-agency-reporting-dashboard-v1.html` | 1.0 | — |
| `agency-reporting-evaluation-protocol-v1` | `downloads/hostdebitmedia-reporting-evaluation-protocol-v1.txt` | `hostdebitmedia-reporting-evaluation-protocol-v1.txt` | 1.0 | — |
| `agency-reporting-workload-sql-v1` | `downloads/hostdebitmedia-reporting-workload-reference-v1.sql` | `hostdebitmedia-reporting-workload-reference-v1.sql` | 1.0 | — |
| `agency-reporting-workload-tco-v1` | `downloads/hostdebitmedia-reporting-workload-tco-v1.csv` | `hostdebitmedia-reporting-workload-tco-v1.csv` | 1.0 | — |
| `agency-workflow-sql-reference-tests-v1` | `downloads/agency-workflow-sql-reference-tests-v1.csv` | `hostdebitmedia-agency-workflow-sql-reference-tests-v1.csv` | 1.0 | — |
| `client-approval-tracker-v1` | `downloads/client-approval-tracker-v1.csv` | `client-approval-tracker.csv` | 1.0 | `/templates/client-approval-workflow-tracker/` |
| `client-approval-tracker-v2` | `downloads/client-approval-tracker-v2.csv` | `client-approval-tracker-v2.csv` | 2.0 | `/templates/client-approval-workflow-tracker/` |
| `client-intake-form-v1` | `downloads/client-intake-v1.txt` | `client-intake-form-template.txt` | 1.0 | `/templates/client-intake/` |
| `client-intake-form-v2` | `downloads/client-intake-form-template-v2.txt` | `client-intake-form-template-v2.txt` | 2.0 | `/templates/client-intake/` |
| `client-onboarding-email-template-v1` | `downloads/client-onboarding-email-template-v1.txt` | `client-onboarding-email-template.txt` | 1.0 | `/workflows/client-onboarding-email-template/` |
| `client-onboarding-questionnaire-v1` | `downloads/client-onboarding-questionnaire-v1.txt` | `client-onboarding-questionnaire.txt` | 1.0 | `/templates/client-onboarding-questionnaire/` |
| `client-onboarding-questionnaire-v2` | `downloads/client-onboarding-questionnaire-v2.txt` | `client-onboarding-questionnaire-v2.txt` | 2.0 | `/templates/client-onboarding-questionnaire/` |
| `client-sign-off-template-v1` | `downloads/client-sign-off-template-v1.txt` | `client-sign-off-template.txt` | 1.0 | `/workflows/client-sign-off-template/` |
| `client-welcome-packet-template-v1` | `downloads/client-welcome-packet-template-v1.txt` | `client-welcome-packet-template.txt` | 1.0 | `/workflows/client-welcome-packet-template/` |
| `digital-agency-client-intake-v1` | `downloads/digital-agency-client-intake-v1.txt` | `digital-agency-client-intake-form.txt` | 1.0 | — |
| `digital-agency-client-intake-v2` | `downloads/digital-agency-client-intake-form-v2.txt` | `digital-agency-client-intake-form-v2.txt` | 2.0 | — |
| `independent-agency-workflow-test-results-v1` | `downloads/independent-agency-workflow-test-results-v1.csv` | `hostdebitmedia-independent-workflow-test-results-v1.csv` | 1.0 | — |
| `monthly-client-reporting-v1` | `downloads/monthly-client-reporting-v1.txt` | `monthly-client-reporting-checklist.txt` | 1.0 | `/templates/monthly-client-reporting/` |
| `monthly-client-reporting-v2` | `downloads/monthly-client-reporting-checklist-v2.txt` | `monthly-client-reporting-checklist-v2.txt` | 2.0 | `/templates/monthly-client-reporting/` |
| `onboarding-checklist-v1` | `downloads/onboarding-v1-1.xlsx` | `client-onboarding-checklist.xlsx` | 1.1 | `/templates/client-onboarding/` |
| `planable-recurpost-cost-scenarios-v1` | `downloads/planable-recurpost-cost-scenarios.csv` | `planable-recurpost-cost-scenarios.csv` | 1.0 | `/software/planable-vs-recurpost/` |
| `website-content-checklist-template-v1` | `downloads/website-content-checklist-template-v1.txt` | `website-content-checklist-template.txt` | 1.0 | `/workflows/website-content-checklist-template/` |
| `website-content-checklist-xlsx-v1` | `downloads/website-content-checklist-template-v1.xlsx` | `website-content-checklist-template.xlsx` | 1.0 | `/workflows/website-content-checklist-template/` |

## 5. MIME metadata discrepancies

The D1 download manifest declares the intended MIME type. R2 currently reports `application/octet-stream` for 11 objects:

| Download ID | Expected D1 MIME | R2 observed MIME |
|---|---|---|
| `client-intake-form-v2` | `text/plain; charset=utf-8` | `application/octet-stream` |
| `client-onboarding-questionnaire-v2` | `text/plain; charset=utf-8` | `application/octet-stream` |
| `monthly-client-reporting-v2` | `text/plain; charset=utf-8` | `application/octet-stream` |
| `digital-agency-client-intake-v2` | `text/plain; charset=utf-8` | `application/octet-stream` |
| `client-approval-tracker-v2` | `text/csv; charset=utf-8` | `application/octet-stream` |
| `agency-operations-toolkit-v2` | `application/vnd.openxmlformats-officedocument.spreadsheetml.sheet` | `application/octet-stream` |
| `independent-agency-workflow-test-results-v1` | `text/csv; charset=utf-8` | `application/octet-stream` |
| `agency-reporting-workload-tco-v1` | `text/csv; charset=utf-8` | `application/octet-stream` |
| `agency-reporting-workload-sql-v1` | `text/plain; charset=utf-8` | `application/octet-stream` |
| `agency-reporting-evaluation-protocol-v1` | `text/plain; charset=utf-8` | `application/octet-stream` |
| `agency-reporting-dashboard-v1` | `text/html; charset=utf-8` | `application/octet-stream` |

**Implementation rule:** the rebuilt download handler should set the response `Content-Type` from the validated manifest record, and should use a safe `Content-Disposition: attachment; filename="..."` policy for downloadable files. Do not serve untrusted HTML as an inline document. Validate XLSX/CSV/TXT payloads with content-level checks before declaring migration complete.

## 6. Five content taxonomy proposals

These five published entries have no useful `content_type` classification. Proposed migration-side values:

| Published path | Proposed type | Basis |
|---|---|---|
| `/software/planable-vs-recurpost/` | `commercial-guide` | Product comparison and buying decision |
| `/workflows/client-onboarding-email-template/` | `workflow-guide` | Operational email sequence and workflow |
| `/workflows/client-sign-off-template/` | `workflow-guide` | Client approval and acceptance process |
| `/workflows/client-welcome-packet-template/` | `workflow-guide` | Onboarding process and client handoff |
| `/workflows/website-content-checklist-template/` | `workflow-guide` | Website content collection workflow |

These are proposals only; the source D1 records were not modified.

## 7. Required validation before production cutover

- [ ] Review the six image exceptions and record explicit migration decisions.
- [ ] Generate a full 48-row media manifest including unreferenced media records; distinguish current published references from unused/orphaned assets.
- [x] Copy the 37 approved images referenced by published revisions to isolated Preview R2; verify 37/37 source/target ETags and byte counts.
- [ ] Reconcile the five unreferenced media records and the additional fallback object before deciding whether they belong in the public rebuild.
- [x] Verify all 29 download payloads byte-for-byte against Production using SHA-256; validate all three XLSX ZIP signatures and all HTTP response headers. Semantic review of CSV/HTML/TXT content remains a separate editorial check.
- [x] Test all 29 public download routes and crawl 94 Preview routes; all download filenames, versions, MIME values and response headers match the migration manifest.
- [ ] Apply validated MIME and Content-Disposition headers in the rebuilt download route.
- [ ] Confirm all original public URLs and download routes remain compatible.
- [ ] Keep all changes in the new repository/preview until explicit production approval.

## 8. Scope and limitations

This manifest records metadata and object-presence reconciliation. It does **not** establish that every file's content is semantically correct, that all image rights have been independently proven, or that download payloads have been opened and validated. No production D1 or R2 changes were made.

The current public site and its production Worker remain untouched.
