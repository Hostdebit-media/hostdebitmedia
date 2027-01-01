# Blocker-Resolution Report — Hostdebit Media Release Blockers

Date: 2027-01-01 (UTC)
Repository: `Hostdebit-media/hostdebitmedia`
Branch: `arena/f3cb2cd1-hostdebitmedia` (session-bound; the requested dedicated blocker-resolution branch is not supported in this environment — same documented deviation as the audit round; no branch was overwritten and all prior commits are preserved)
Round basis: code-final SHA `ec647498740df5f937350cc90cce887ce3915c5c`, documentation-final `2fa7fb48116faf6c9b5fb761195c464049d9b2733`
Production approval: **false** (unchanged). No Production/Preview deployment, no merge, no Cloudflare D1/R2/DNS/binding/secret change, no real emails or subscribers.

## Blocker 1 — Dependency security (14 npm audit findings)

Investigated all 14 package findings (63 advisory references) via `npm audit --json`, `npm ls`, and `npm view`. Full per-package analysis, remediations and the Astro 7 upgrade plan: `docs/release/dependency-upgrade-plan-2027-01-01.md`.

**Implemented (safe, same-major):** `package.json` overrides fixing 8 of 14 findings —
`ws`→8.23.4, `css-what`→8.1.0, `undici@>=7.0.0 <7.30.1`→7.30.5, `sharp@>=0.34.0 <0.35.5`→0.35.6, `domutils@>=1.3.0 <=4.0.2`→4.1.2, `esbuild@>=0.27.3 <0.28.1`→0.28.2 (css-select and svgo clear transitively).

**Audit re-run after remediation:** 14 (1 critical, 9 high, 3 moderate, 1 low) → **6 (1 critical, 5 high)**. Resolved packages verified: `css-select, css-what, domutils, esbuild, sharp, svgo, undici, ws`.

**Deferred (6 findings — astro critical, @astrojs/cloudflare, nested wrangler, nested miniflare, zod, zod-to-ts):** all require one coordinated major upgrade train (astro 5→7 + adapter 12→15). Reachability verified low/none (no `define:vars`, no server islands, no View Transitions, no MDX, no `astro:assets`/`/_image`, no Cloudflare `images` binding, zod is build-time-only over trusted snapshots, wrangler/miniflare are dev/CI tooling never shipped to the Worker runtime). Rejected remediations documented: `audit fix --force`, wrangler *downgrade* to 3.107.3, zod 4 under astro 5.

**Classification: RESOLVED AND TESTED for 8 of 14 findings; NOT RESOLVED (deferred, planned) for the 6 major-upgrade findings.**

## Blocker 2 — Toolkit XLSX discrepancy (17,983 vs 31,266 bytes)

Investigation: `docs/release/evidence/toolkit-xlsx-reconciliation-2027-01-01.md`.

- **Authoritative source determined:** the R2 object (31,266 bytes, etag/md5 `739cb704a7ee6fcb57ceb659ba1de2a2`, last-modified 2026-11-25), because the serving handler reads R2 and the D1 record + handler + object matrix agree on 31,266. The local static copy is a dev fallback, committed once on 2026-12-30.
- **Root cause identified (forensic):** the local file is a **truncated partial transfer** — 14 ZIP local-file headers, 0 central-directory records, no EOCD; 13 entries decompress with matching CRC-32; entry 14 (`xl/worksheets/sheet10.xml`) is cut mid-stream; the leading xlsx records (`[Content_Types].xml`, rels, docProps) are absent. It is a corrupt copy, **not** a different document version. All 12 other local download files match their matrix etags byte-for-byte.
- **Correct file not prepared locally:** reconstructing missing bytes would fabricate a new object, not recover the authoritative one. R2 was not modified.
- **Reconciliation proposal documented** (§5 of the evidence doc): authorized download of the object from the isolated Preview bucket (SHA-256-verified identical to Production source on 2026-12-31), verify md5 `739cb704…` + size 31,266 + valid ZIP, replace the local static file, re-run download verifications. Production behavior is unaffected either way.

**Classification: BLOCKED BY EXTERNAL REQUIREMENT (authorized R2 read needed; root cause and proposal complete).**

## Blocker 3 — Six unapproved media IDs

Investigation: `docs/release/evidence/unapproved-media-ids-2027-01-01.md` (per-ID table: page, snapshot reference, live Production URL, R2 object/format, review state, dimensions, copyright evidence).

Key evidence found: `docs/MEDIA-MIGRATION-MANIFEST.md` — five IDs are **Pending** (provenance *claims* only: `editorial-upload` / credit `Hostdebitmedia` / rights `Original editorial graphic`; **no reviewer, no review timestamp**), and `a19399b0…` (Content Snare) has **no review record** (hold). Migration rule 4 explicitly forbids promoting pending/unreviewed assets. The Preview bucket intentionally does not contain these six objects (they 404 by design), so allowlisting them now would also create broken image/OG references. Dimensions for the six objects are not recorded in repository evidence.

**No allowlist change was made** (per the instruction not to add images without sufficient evidence — the evidence on file is by definition insufficient). Documented unblock path: completed human review (reviewer + timestamp) → authorized Preview object copy → allowlist + test extension → rebuild.

**Classification: BLOCKED BY EXTERNAL REQUIREMENT (completed image review required).**

## Blocker 4 — 81-URL historical inventory

Searched repository tree, git history (`git log --all --diff-filter=A` for URL/export artifacts) and docs: the original 2026-12-29 crawl export (job `41e73c84-f301-4457-a4f0-5b056e4e975e`) is **not in the repository** — confirmed by `docs/ROUTES-INVENTORY.md`, `docs/RESTORATION-MANIFEST.md`, and the prior owner-confirmed statement (2026-12-31) that they do not possess it. Nothing was fabricated.

What exists is an **owner-provided 81-row current URL export** (2026-12-31) preserved in `docs/release/evidence/step-02-url-matrix-2026-12-31.csv` (81 data rows, 81 unique URLs, all `http_status_verification=NOT_RUN`). Re-validated against the current build this session (new dated addendum in `step-02-url-reconciliation.md`):

- 43/43 snapshot `full_path` values present in the export (recomputed).
- 16/16 export download URLs map to D1 records + handlers + exact R2 keys.
- Candidate sitemap: 66 unique locs (1 home, 21 software, 24 workflows, 6 templates, 4 topics, 10 institutional/static); delta vs export = `/cookies/` and `/topics/` **added after** the export (additions, not regressions); `/rss.xml` route outside sitemap; no `/downloads/` URLs in sitemap by design (handler routes, dynamically served).
- Verified facts vs assumptions are separated in the addendum; no HTTP status/redirect/canonical claims from source-level inspection.

**Classification: historical 81-URL reconciliation — BLOCKED BY EXTERNAL REQUIREMENT (owner-confirmed unavailable); replacement current-state baseline — RESOLVED BUT RUNTIME UNVERIFIED.**

## Blocker 5 — Release documentation

- Final audit report `final-audit-report-2027-01-01.md` corrected: **code-final SHA `ec647498740df5f937350cc90cce887ce3915c5c`** vs **documentation-final HEAD `2fa7fb48116faf6c9b5fb761195c464049d9b2733`**, with both GitHub Actions runs recorded (53147302588 success on `ec64749`; 53147512759 success on `2fa7fb4`), plus a pointer to this blocker-resolution round.
- `docs/release/go-live-state.json` updated with evidence-backed statuses only (toolkit forensics, media decision, dependency remediation counts, URL baseline re-validation, validation results).

**Classification: RESOLVED AND TESTED.**

## Blocker 6 — Validation (executed this round)

| Command | Result |
|---|---|
| `npm audit` (before overrides) | 14 findings (1 critical, 9 high, 3 moderate, 1 low) |
| `npm audit` (after overrides) | **6 findings (1 critical, 5 high)** — all deferred-major set |
| `npm test` | **19/19 pass, 0 fail** |
| `npm run test:schema` | **6/6 pass** |
| `npm run check` | **0 errors, 0 warnings, 0 hints** (55 files) |
| `npm run build` | **Complete** |
| GitHub Actions (final SHA) | **Validate Astro application run 53150562341 — completed/success** on terminal commit `4fce74c7e492cff67dbba6e5ce05f1fb258542a9` (https://github.com/Hostdebit-media/hostdebitmedia/actions/runs/53150562341) |

## Final verdict

**CONDITIONAL GO — EXPLICIT BLOCKERS REMAIN** (unchanged, now with narrower blockers). Repository-level validation is fully green and 8 of 14 dependency findings are fixed and re-audited; release to Production still requires: (1) authorized recovery of the authoritative toolkit xlsx object, (2) completed image review for the six held media IDs plus Preview object copy, (3) the planned Astro 7 dependency-upgrade PR for the remaining 6 audit findings, and (4) Preview runtime acceptance including the historical-URL comparison. Production approval remains false; this round stopped before any merge, Preview deployment or Production deployment.

## Round-2 addendum — remediation mission (2027-01-01, later session)

Basis: terminal SHA `158e218eb69e9022c962e2bcd6fba034d92ab6c7`. Same absolute
restrictions honored (no Production/Preview/deploy/infra changes; no downgrades;
no forced upgrades; media not approved; no fabricated bytes or HTTP results).

**Dependency vulnerabilities (Task 1).** Investigated the six remaining findings
per-package with `npm audit --json`, `npm ls`, `npm explain`, `npm view` and
advisory ranges (`docs/release/dependency-upgrade-plan-2027-01-01.md` §2–§3).
Found and applied one additional **safe, same-major** remediation: `@astrojs/cloudflare@12.6.13`
pins wrangler exactly `4.59.2`, keeping a vulnerable nested copy (wrangler 3.0.0–4.60.0
via miniflare 4 + zod 3.25.76). Root-level override `wrangler: "^4.135.0"`
(matches the root devDependency spec exactly, per npm override rules; 4.59.2 →
4.177.0 is an upgrade) removed the nested chain; only wrangler 4.177.0 +
miniflare 5.20261217.1 (zod 4.6.6) remain. `npm audit` re-run: **6 → 4 findings**
(astro critical + 12 advisories; @astrojs/cloudflare low SSRF + via astro;
zod high; zod-to-ts high). Evidence that no further same-major remediation
exists: latest astro 5.x is the installed 5.18.2 and every astro advisory range
covers 5.x; zod-to-ts peers `zod: '^3'` so zod-4 under astro 5 breaks.
Classification: wrangler + miniflare findings **RESOLVED AND TESTED** (audit
re-run + full regression + CI); astro, @astrojs/cloudflare, zod, zod-to-ts
**DEFERRED WITH JUSTIFICATION** (require the Astro 7 train; low exploitability
documented but not counted as resolution).

**Astro 7 migration assessment (Task 1b).** Prepared as a separate migration,
not implemented here. Target: astro 7.5.8 (node ≥22.23.4, zod ^4.6.7, vite ^8.4.2)
with adapter 14.4.11 (path A: peers astro ^7.4.0 + wrangler ^4.125.0) or adapter
15.0.1 (path B: vite-plugin pipeline). Proposed branch
`agent/astro7-security-upgrade` (branch creation unsupported in this session).
Full plan, compatibility notes, regression matrix and rollback strategy:
upgrade-plan §4.

**Toolkit XLSX (Task 2).** Runbook prepared (toolkit evidence §7) and
operationalized in `scripts/verify-toolkit-integrity.mjs`: checks size, md5/etag
fingerprint `739cb704a7ee6fcb57ceb659ba1de2a2`, EOCD, central-directory
consistency, per-entry CRC + sizes, workbook XML balance and 10-sheet count.
Self-tested: exit 1 on the known-truncated file (0/7), exit 0 on a valid
structural fixture with matching fixture fingerprints (8/8). Local file NOT
replaced; R2 untouched. Classification: **BLOCKED BY EXTERNAL REQUIREMENT**
(authorized Preview-bucket read); procedure RESOLVED AND TESTED at script level.

**Six media IDs (Task 3).** Registry-row template and follow-up
Preview-copy/allowlist/test-extension procedure documented (media evidence §6);
no ID approved, allowlisted or copied. Classification: **BLOCKED BY EXTERNAL
REQUIREMENT** (completed human review required).

**81-URL HTTP validation (Task 4).** `scripts/validate-url-matrix.mjs` prepared:
read-only GET validation of all 81 rows with status, redirect chain, final URL,
content type, response time, canonical extraction, error classification and an
optional authorized-Preview column; unexecuted rows keep NOT_RUN (verified by a
limited self-test; requests fail honestly in this environment). NOT executed:
no network route to the site and no authorized Preview origin here.
Classification: procedure READY AND SELF-TESTED; execution **BLOCKED BY EXTERNAL
REQUIREMENT**.

**Regression validation (Task 5).** After the wrangler override: `npm test`
19/19, `npm run test:schema` 6/6, `npm run check` 0/0/0, `npm run build`
Complete; dist re-audited (44/44 JSON-LD incl. homepage @graph + 43 Article
blocks, sitemap 66 unique locs, 100/100 internal hrefs, /software/ 19 cards +
featured + 18 images, /workflows/ 23 cards + 19 images, 29/29 download mapping,
Contact/Newsletter still disabled, wrangler.jsonc untouched). GitHub Actions on
the terminal SHA of this round recorded in the session transcript.
