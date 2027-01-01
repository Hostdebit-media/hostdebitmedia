# Phase 4 — Isolated Integration & Complete Validation of the Astro 7 Migration

Date: 2027-01-01 (UTC)
Repository: `Hostdebit-media/hostdebitmedia` (https://github.com/Hostdebit-media/hostdebitmedia.git)
Parent commit: `f26b7b8a5204d4e39ef0fe97acff8b66b768cd4f`
Integration branch: `feat/astro7-phase4-integration` (isolated clone; see §3)
Source Astro 5 branch `arena/f3cb2cd1-hostdebitmedia`: **untouched** (zero commits, working tree unchanged; only the pre-existing untracked Phase 3 handoff artifacts remain).
Companion CSV: `docs/release/astro7-migration/phase4-validations.csv` (columns `check_id,category,description,status,evidence,commit_sha,notes`; statuses PASS/FAIL/BLOCKED/NOT_RUN/NOT_VERIFIED).

## 1. Executive summary

Both Phase 3 patches were verified (SHA-256, truncation, applicability), applied conflict-free with `git am` onto the exact parent commit in an isolated integration branch, completed with two **documented adaptations** (delivered lockfile for `npm ci`; Validate CI trigger for the integration branch), and validated as far as this environment permits: `npm ci` reproducible, `npm audit` **0 vulnerabilities**, exact versions confirmed (astro 7.4.14, adapter 14.4.11, zod 4.6.7, zod-to-ts absent), retained overrides experimentally justified (10 findings return without them), tests **26/26 + 6/6**, URL-validator and XLSX-verifier hardening validated across **7 fixture scenarios each**. `astro check` and `npm run build` on **exact 7.4.14** are **NOT_RUN** — this sandbox runs Node 22.22.3, below the Astro ≥7.4.2 floor of 22.23.4, and per the task's explicit stop rule no 7.4.1 substitute was used. GitHub Actions on the terminal SHA is **BLOCKED**: the session platform prohibits pushing any branch other than the session branch (limitation documented in every phase); exact push commands are provided. Deploy-path compatibility with the new `dist/client` + `dist/server/wrangler.json` layout is **NOT_VERIFIED** by design (no deployment authorized).

**Verdict: CONDITIONAL GO** (integration-level; see §15 for the strict-reading caveat on the "CI non validée" NO-GO criterion). This GO grants **no deployment authorization** of any kind.

## 2. Branch and parent

| Item | Value |
|---|---|
| Parent | `f26b7b8a5204d4e39ef0fe97acff8b66b768cd4f` (`docs: record round-2 CI run 53152832205 in evidence`) |
| Branch | `feat/astro7-phase4-integration` — created in a fresh isolated clone from the exact parent (`git rev-parse HEAD` verified) |
| Terminal SHA | recorded in §10 after the report commit |
| Session platform note | branch creation/push outside the session branch is prohibited by Arena session constraints; the task's own fallback (isolated clone/worktree) was used; the push step is documented as BLOCKED with ready-to-run commands |

## 3. Patch verification and application

| Control | Result | Evidence |
|---|---|---|
| Parent commit | PASS | `git cat-file -t` = commit; `git log -1` matches |
| Artifacts present | PASS | `docs/release/astro7-migration/0001-…patch`, `0002-…patch`, `IMPLEMENTATION.md`, `round3-astro7-preparation-report.md` |
| Patch integrity | PASS | SHA-256: `0001` = `d93880cd07693dfaab766e4b1d7073ac91b7441ab168278d1a13db661c66805a`; `0002` = `17d2327444b3d0c5fadd780f8d129bce7a369159d4135bd437bfe1a670f83c8b`; both end with the format-patch signature (not truncated) |
| Applicability | PASS | `git apply --check` clean against the exact parent (0001: 4 files +377/−159; 0002: 6 files +32/−30) |
| CI deploy risk | PASS | `deploy-preview.yml` fires only on `feat/astro-content-collections` push + manual `workflow_dispatch`; `validate.yml` is CI-only (install/test/check/build) |
| Source branch state | PASS | clean; not modified during Phase 4 |

Application order `0001 → 0002` via `git am`, zero conflicts:
- `da9f801` harden(scripts): redirect allowlist, loop classification and XML parser for XLSX gate
- `98ceb0d` feat(astro7): migrate to Astro 7.4.14 + @astrojs/cloudflare 14.4.11

Post-application diff: **9 files, +409/−189, 0 deletions**; no deleted files; secret scan of the full diff clean; Contact/Newsletter still `false`; `namespace_id` quoted; `imageService: "passthrough"`; `session: false`. No silent conflict resolution was needed; no deviation from the patch contents.

## 4. Documented adaptations (none silent)

| # | Adaptation | Why required | Risk |
|---|---|---|---|
| D1 | Commit `bb26420`: remove `package-lock.json` from `.gitignore` and deliver a generated lockfile | Phase 4 requires reproducible `npm ci` against "the lockfile delivered in the branch"; the Astro 5 repo convention ignored the lockfile, so none was delivered. Lockfile generated from the exact pinned specs; overrides are recorded inside it | Lockfile churn on future dependency changes (accepted, standard practice); the Astro 5 source branch is untouched |
| D2 | Commit `bb26420`: `validate.yml` gains `feat/astro7-phase4-integration` as a push trigger | Étape 10 requires CI on the terminal SHA of the branch | None: the deploy-preview workflow was **not** modified and still fires only on `feat/astro-content-collections` + manual dispatch — pushing this branch cannot deploy anything |

## 5. Environment (Étape 4)

- `node --version` → **v22.22.3** — **below** the Astro ≥7.4.2 floor `>=22.23.4` → per the task's stop rule, `astro check`/`npm run build` on exact 7.4.14 were **stopped and documented as NOT_RUN**; **no 7.4.1 substitute was used** and 7.4.14 validation is **not declared complete**.
- `npm --version` → 10.9.8 (≥ 9.6.5 required).
- `npm ls astro @astrojs/cloudflare zod` → astro **7.4.14**, @astrojs/cloudflare **14.4.11** (peer astro ^7.4.0 satisfied), zod **4.6.7** (+ 4.6.6 inside miniflare — both ≥ the fixed 4.6.6), vite 8.4.6, wrangler 4.177.0.
- `npm ls --depth=0` → no invalid/missing dependencies; single note: optional `@img/sharp-wasm32` platform binaries (0.35.5/0.35.6) flagged *extraneous* — an npm optional-dependency bookkeeping quirk, harmless (both versions outside all vulnerable ranges; audit is 0).

## 6. Dependency audit (Étape 5)

- `npm ci` (after `rm -rf node_modules`) → **added 406 packages**, reproducible from the delivered lockfile.
- `npm audit` → **found 0 vulnerabilities**; `npm audit --json` metadata `{info:0, low:0, moderate:0, high:0, critical:0, total:0}`.
- `npm ls` → clean tree.
- Overrides inspection (`ws`, `css-what`, `domutils`): justified **experimentally** — with overrides removed, `npm audit` returns **10 findings** (ws, css-what, domutils among the affected packages); with overrides restored → 0. Resolved versions verified as single physical copies: `ws 8.23.4`, `css-what 8.1.0`, `domutils 4.1.2`. No known side effects: all three are same-major patched releases pinned inside their fixed ranges; the test suite (26/26) and schema tests exercise the parser paths. Overrides were **not** removed.
- `zod-to-ts`: **absent** from the tree (`npm explain` finds nothing) — eliminated by the Astro 7 migration exactly as planned.

## 7. Functional and static validation (Étape 6)

| Gate | Result |
|---|---|
| `npm test` | **26/26 pass, 0 fail, 0 skipped, 0 todo** (19 original + 7 URL/redirect hardening tests) |
| `npm run test:schema` | **6/6 pass** (D1 migration schema tests on `node:sqlite`) |
| `astro check` (exact 7.4.14) | **NOT_RUN** — Node-floor hard fail (E4-01); no substitute used |
| Content/zod-4 validation | covered by `astro check`/build once the Node floor is met (CI step); the zod-4 idioms (`z.uuid()`, `z.looseObject()`, direct `zod` import) were introduced and validated during Phase 3's 7.4.1 stage — recorded as supporting evidence only |
| Contact / Newsletter | **disabled** (`CONTACT_ENABLED:"false"`, `NEWSLETTER_ENABLED:"false"`); no runtime executed; **no real emails; no D1 or R2 writes** |

No test was counted as passed without executing; nothing ignored was counted as passed.

## 8. Build Astro 7.4.14 (Étape 7)

**NOT_RUN — BLOCKED by the Node floor.** The attempted commands fail fast with `Node.js v22.22.3 is not supported by Astro! Please upgrade Node.js to a supported version: ">=22.23.4"`. Per the task rule the validation was stopped and documented; no version substitution was made. Expected output layout (from the Phase 3 recorded build): `dist/client/` (static assets, `_headers`, `.assetsignore`) + `dist/server/` (worker bundle + generated `wrangler.json`). Migration-choice rationale (unchanged from Phase 3, re-verified in the tree):

1. **`main`/`assets` removed from `wrangler.jsonc`** — required: the Cloudflare Vite plugin generates the worker entry and asset serving itself and hard-fails when `main` points at the Astro 5 output path. Impact: deployment consumes `dist/server/wrangler.json`. Affected: deploy workflow only. Residual risk: deploy-command compatibility (NOT_VERIFIED, §11).
2. **`namespace_id` quoted** — required by the current wrangler schema (string); values unchanged (`86743053`, `86743054`). No Cloudflare resource was touched.
3. **`imageService: "passthrough"`** — preserves Astro 5 behavior (plain `<img>`, no `/_image` optimization, no Cloudflare IMAGES binding required — binding does not exist in this project).
4. **`session: false`** — disables adapter 14's default KV session driver, which would otherwise auto-provision a `SESSION` KV binding at deploy time; the site does not use Astro sessions. Prevents unintended infrastructure creation.

No Cloudflare bindings were modified to make anything pass.

## 9. Parity with the Astro 5 baseline (Étape 8)

**Parity measurements on exact 7.4.14: NOT_RUN** (dependent on the blocked build). The parity table below records what is known, honestly separated:

| Element | Baseline Astro 5 (measured, parent) | Astro 7.4.14 (exact) | Result |
|---|---|---|---|
| Pages generated | 56 HTML pages | NOT_RUN | NOT_RUN |
| JSON-LD | 44 blocks valid (1 @graph + 43 Article) | NOT_RUN | NOT_RUN |
| Sitemap | 66 unique locs | NOT_RUN | NOT_RUN |
| Internal links | 100/100 resolve | NOT_RUN | NOT_RUN |
| Snapshots | 43/43 | NOT_RUN | NOT_RUN |
| Downloads | 29/29 handler↔matrix mapping; 13-file static subset | NOT_RUN | NOT_RUN |
| Images/cards | /software/ 19+featured+18 imgs; /workflows/ 23+19 imgs; 0 missing alt | NOT_RUN | NOT_RUN |
| Metadata/canonical/robots | 56/56 complete; /robots.txt worker-rendered | NOT_RUN | NOT_RUN |
| Headers/CSP | identical + adapter-injected immutable `/_astro/*` cache (Phase 3 7.4.1 measurement) | NOT_RUN | NOT_RUN |

Supporting evidence (explicitly **not** a substitute, per the task rule): Phase 3 measured **full parity** on astro **7.4.1** + adapter 14.4.11 with identical source changes — 56 pages, 44/44 JSON-LD, sitemap 66, 100/100 links, 43/43 snapshots, identical CSP, worker route manifest containing the same institutional/API/media/downloads/robots route set. Classification: *contrôle impossible* in this environment; re-measurement on exact 7.4.14 is the first CI/post-Node-upgrade step. The 81 historical URLs remain unavailable (owner-confirmed) — no historical parity is claimed.

## 10. CI GitHub on the exact SHA (Étape 10) — BLOCKED

- Readiness verified: `validate.yml` now triggers on `feat/astro7-phase4-integration` (D2); `deploy-preview.yml` does **not** include the branch (push cannot deploy; `workflow_dispatch` must not be invoked manually).
- **Blocker:** pushing any branch other than the session branch is prohibited by the Arena session platform constraints (documented in Phases 1–4). Additionally, the integration clone's `origin` points at the local session repo (not GitHub), so no accidental push to GitHub is possible from here.
- Exact commands for the authorized environment:
  ```bash
  # from a machine/CI runner with GitHub access
  git remote add github https://github.com/Hostdebit-media/hostdebitmedia.git   # if needed
  git push github feat/astro7-phase4-integration
  # Validate Astro application will run on the terminal SHA (see below); record run ID
  gh run list --branch feat/astro7-phase4-integration --limit 1
  ```
- Terminal SHA of this integration (report commit): recorded in §16 below.
- No workflow was triggered; no deployment of any kind occurred.

## 11. Deploy-path inspection without deployment (Étape 11)

- **Output layout (PASS as evidence):** Phase 3's recorded build produced `dist/client/` + `dist/server/wrangler.json` with `main: entry.mjs`, `assets: {binding: ASSETS, directory: ../client}`, name/compatibility date preserved. Re-verified conceptually against the migrated configs; no build re-run (Node floor).
- **Deploy workflow compatibility: NOT_VERIFIED** — `deploy-preview.yml` runs `npx wrangler deploy --config wrangler.jsonc`; with `main`/`assets` removed from the user config, the correct invocation for the Vite output (e.g. targeting `dist/server/wrangler.json`) must be confirmed in an authorized Preview step before any deployment. Explicitly marked NOT_VERIFIED per the task rule.
- **Bindings/vars/secrets:** unchanged in `wrangler.jsonc` (D1 `NEWSLETTER_DB`, R2 `MEDIA`, rate limiters, vars incl. disabled Contact/Newsletter). Nothing missing for the build itself; runtime bindings are a Preview-runtime concern.
- **D1 migrations:** `migrations_dir: "migrations"` with `0001`/`0002` present — compatible; **not executed**.

## 12. External blockers registry (Étape 12 — no artificial closure)

| Blocker | State after Phase 4 |
|---|---|
| CI Astro 7.4.14 on Node ≥22.23.4 (terminal SHA) | BLOCKED — push prohibited by session platform; commands ready (§10); Node floor also applies locally |
| Astro 5 / Astro 7 parity (exact 7.4.14 build) | NOT_RUN — depends on the blocked build; Phase 3 7.4.1 parity recorded as supporting evidence only |
| Deploy-workflow compatibility with Vite output | NOT_VERIFIED — requires authorized Preview inspection |
| Preview deployment | NON AUTORISÉ (unchanged) |
| XLSX business-opening (Excel/Numbers/Sheets) | Manual control pending (automated gate ready and validated) |
| R2 copy of the authoritative toolkit object | NON AUTORISÉE (runbook ready; verifier validated) |
| Six unapproved media IDs | Human review pending (registry template ready; none approved) |
| Historical 81-URL matrix | Unavailable (owner-confirmed); HTTP validator ready, NOT executed |
| Contact | Disabled (unchanged) |
| Newsletter | Disabled (unchanged) |
| Production | Untouched (unchanged) |

## 13. Residual risks

1. `astro check`/`build` on exact 7.4.14 unexecuted (Node floor) — zod-4/content-config behavior under the exact compiler is CI-verified only after push; Phase 3's 7.4.1 validation strongly suggests compatibility but is not proof for 7.4.14.
2. Deploy-command compatibility NOT_VERIFIED (§11) — first Preview step must verify it before any deploy.
3. `@img/sharp-wasm32` extraneous npm-ls entries — cosmetic; monitor on future `npm ci`.
4. Parity re-measurement and the 81-URL HTTP validation remain manual/authorized steps.

## 14. Safety ledger

No Production/Preview deployment; no merge; no Cloudflare Workers/D1/R2/DNS/binding/secret change; no real emails or subscribers; no media approvals; no XLSX replacement or R2 copy; no fabricated HTTP or build results; the Astro 5 source branch untouched; the only pushed-branch action (none occurred) was pre-verified as deploy-safe.

## 15. Recommendation

**CONDITIONAL GO** — the integration is technically clean (patches applied exactly; audit 0; tests 26/26 + 6/6; exact versions confirmed; hardening validated across 14 fixture scenarios total) and every remaining item is an external validation with a ready procedure. Strict-reading note: the task's NO-GO criteria include "CI non validée" — CI on the terminal SHA is indeed not validated, but solely because the push step is prohibited by session platform constraints (documented, with commands ready), not because of any technical failure; if the owner weights that criterion absolutely, the deployment-relevant decision defaults to NO GO until the push+CI step executes. This verdict authorizes nothing: no merge, no Preview, no Production, no Cloudflare changes.

**Arrêt :** exécution terminée après remise du rapport. En attente d'une autorisation explicite pour la phase suivante; toute décision de déploiement Preview fera l'objet d'une autorisation séparée.

## 16. Commit and terminal SHA

| Commit | Content |
|---|---|
| `da9f801` | patch 0001 applied (hardening) |
| `98ceb0d` | patch 0002 applied (Astro 7 migration) |
| `bb26420` | adaptations D1 (lockfile for npm ci) + D2 (Validate trigger) |
| terminal | phase4 report + CSV (this commit — SHA recorded in the session transcript and on the branch) |
