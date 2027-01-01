# Dependency Security — Investigation, Safe Upgrades and Upgrade Plan

Dates: 2027-01-01 (UTC), updated after the second remediation round (same day)
Branch: `arena/f3cb2cd1-hostdebitmedia`
Baseline audited: HEAD `2fa7fb48116faf6c9b5fb761195c464049d9b2733`; round 2 basis `158e218eb69e9022c962e2bcd6fba034d92ab6c7`
Method: `npm audit --json`, `npm ls`, `npm explain`, `npm view <pkg> [--json]`, upstream advisory ranges (github.com/advisories). No package was downgraded; no major upgrade was forced; no `audit fix --force` was used.

## 1. Result summary (cumulative, both rounds)

| Metric | Audit round | After round 1 (overrides) | After round 2 (wrangler override) |
|---|---|---|---|
| npm audit findings | 14 (1 critical, 9 high, 3 moderate, 1 low) | 6 (1 critical, 5 high) | **4 (1 critical, 2 high, 1 low)** |
| Findings resolved | — | 8 packages: css-select, css-what, domutils, esbuild, sharp, svgo, undici, ws | 2 packages: wrangler (nested copy), miniflare (nested copy) |
| Remaining | 6 | 6 | 4 — astro, @astrojs/cloudflare, zod, zod-to-ts (all require the Astro 7 train) |

Round 2 regression evidence: `npm test` 19/19, `npm run test:schema` 6/6, `npm run check` 0/0/0 (55 files), `npm run build` Complete, `npm ls wrangler miniflare` healthy (single deduped wrangler 4.177.0 + miniflare 5.20261217.1 with zod 4.6.6), dist re-audited (44/44 JSON-LD parse incl. homepage @graph + 43 Article blocks; sitemap 66 unique locs; 100/100 internal hrefs resolve; /software/ 20 hrefs = 19 cards + featured; /workflows/ 23 cards + 19 images; 29/29 download handler↔matrix mapping).

## 2. Applied overrides (package.json, both rounds)

```json
"overrides": {
  "ws": "8.23.4",
  "css-what": "8.1.0",
  "undici@>=7.0.0 <7.30.1": "7.30.5",
  "sharp@>=0.34.0 <0.35.5": "0.35.6",
  "domutils@>=1.3.0 <=4.0.2": "4.1.2",
  "esbuild@>=0.27.3 <0.28.1": "0.28.2",
  "wrangler": "^4.135.0"
}
```

Round 2 note (`wrangler` override): `@astrojs/cloudflare@12.6.13` pins its dependency **exactly** `wrangler@4.59.2` (verified via `npm view @astrojs/cloudflare@12.6.13 dependencies`), which pulled the vulnerable nested wrangler (vulnerable range `3.0.0 - 4.60.0` via miniflare 4.20260114.0 + zod 3.25.76). The root devDependency `wrangler@^4.135.0` (resolves 4.177.0) is **not** in any vulnerable range. npm rejects scoped overrides for packages that are also direct root dependencies unless the specification matches the root, so the override is declared at top level with the exact root spec `^4.135.0` (upgrade 4.59.2 → 4.177.0, same major, no downgrade). Rejected alternatives: `$wrangler` nested reference (did not reify in npm 10.9.8), nested `"@astrojs/cloudflare": {"wrangler": "4.177.0"}` (not applied by npm for the same direct-dependency rule). The adapter's only wrangler usage is `getPlatformProxy` (dev-time platform proxy; not exercised by `check`/`build`/`test`); full regression + CI validated the new pairing.

## 3. The four remaining findings — individual dispositions

### 3.1 `astro` 5.18.2 — direct dependency — CRITICAL (highest priority)

- Advisories (13 attached): GHSA-26w7-cxv4-gfx2 **critical** (RCE through AVIF image optimization, vulnerable `<7.2.8`); high GHSA-2pvr-wf23-7pc7 (Host-header SSRF in prerendered error-page fetch, `<6.4.6`), GHSA-8hv8-536x-4wqp (reflected XSS via unescaped slot name, `<6.3.3`); moderate GHSA-j687-52p2-xcff, GHSA-jrpj-wcv7-9fh9, GHSA-f48w-9m4c-m7f5, GHSA-4g3v-8h47-v7g6, GHSA-376h-93r7-7g6f, GHSA-98hj-9722-w3j8; low GHSA-xr5h-phrj-8vxv, GHSA-7pw4-f3q4-r2p2, GHSA-mh32-jxcr-mh9f.
- Fixed versions: every advisory range covers all 5.x releases (e.g. `<6.1.6`, `<6.3.3`, `<6.4.6`, `<7.2.8`, `<=7.4.6`); the newest 5.x is 5.18.2 — already installed — so **no same-major patch exists** (verified via `npm view astro@5 version`).
- Vulnerable code paths / exploitability: the exploitable surfaces are `define:vars` scripts (grep: 0 uses), server islands (0), View Transitions / `transition:*` (0), MDX/JSX rendering (0), spread props with dynamic attribute names (0), dynamic tag names (0), `astro:assets`/`/_image` AVIF endpoint (0 — `astro:assets` never imported; no image service configured), prerendered error-page Host fetch (not used). Cloudflare adapter `images` binding (required by the adapter advisory) is absent from `wrangler.jsonc`.
- Conclusion: exploitability in this application is **low**, but per the decision rule low exploitability is not "resolved". Remediation requires the Astro 7 train (§4). Classification: **DEFERRED WITH JUSTIFICATION** (no compatible patch exists; migration prepared, not implemented on the release branch).

### 3.2 `@astrojs/cloudflare` 12.6.13 — direct dependency — HIGH (aggregated)

- Own advisory: GHSA-88gm-j2wx-58h6 low (SSRF via redirect following in the image-binding-transform endpoint, vulnerable `<13.1.10`) plus `via astro` and `via wrangler` effects.
- Fixed versions: 13.1.10+ for the image advisory; adapter 13.7.0 peers astro ^6.3.0; adapter 14.4.11 peers astro ^7.4.0 (+ peer wrangler ^4.125.0, deps `@cloudflare/vite-plugin` ^1.72.0, vite ^8.4.1); adapter 15.0.1 peers astro ^7.5.0 (deps `@cloudflare/vite-plugin` ^2.0.3, vite ^8.4.2; wrangler no longer a peer). No 12.x fix exists (latest 12.x = 12.6.13, installed).
- Exploitability: requires a Cloudflare `images` binding — not configured; not exploitable today.
- Remediation: upgrade together with astro 7 (§4). Classification: **DEFERRED WITH JUSTIFICATION**.

### 3.3 `zod` 3.25.76 — transitive (astro) — HIGH

- Advisory GHSA-mrhx-c7xc-m3w5 (memory exhaustion validating oversized constrained collections), vulnerable `<4.6.6`; astro 7 ships `zod ^4.6.7` (verified `npm view astro@7.5.8 dependencies.zod`).
- No zod 3 fix exists. A zod-4 override under astro 5 is **not viable**: astro 5's content layer uses the zod 3 API and `zod-to-ts@1.2.0` declares peer `zod: '^3'` (verified `npm view zod-to-ts@1.2.0` — forcing zod 4 would break content-collection validation and type generation).
- Exploitability: zod validates build-time migration snapshots only (`src/content.config.ts`); no runtime request data passes through zod (API routes validate manually). Not reachable at runtime.
- Remediation: Astro 7 train. Classification: **DEFERRED WITH JUSTIFICATION**.

### 3.4 `zod-to-ts` 1.2.0 — transitive (astro) — HIGH

- Flagged `via zod` (its peer `zod: '^3'` pulls the vulnerable 3.x line). No standalone fix: a fixed zod-to-ts supporting zod 4 arrives with the astro 7 train.
- Exploitability: build-time only (content-collection type generation). Remediation: Astro 7 train. Classification: **DEFERRED WITH JUSTIFICATION**.

## 4. Astro 5 → 7 migration assessment (separate migration — NOT implemented on this branch)

The migration is deliberately **not implemented** in the release branch. This session cannot create branches, so the exact proposed branch name is:

**`agent/astro7-security-upgrade`** (branched from the release-candidate terminal commit; one migration commit series, never merged to `main` without human review).

### 4.1 Target versions and pairing

| Package | Current | Migration target | Verified constraint |
|---|---|---|---|
| astro | 5.18.2 | **7.5.8** (latest 7.x) | engines `node >=22.23.4`, `npm >=9.6.5`; deps zod ^4.6.7, vite ^8.4.2; peers only @astrojs/markdown-remark ^7.3.0 |
| @astrojs/cloudflare | 12.6.13 | **14.4.11 (Path A — recommended first)** | peers astro ^7.4.0, wrangler ^4.125.0 (root wrangler 4.177.0 satisfies); deps vite ^8.4.1, @cloudflare/vite-plugin ^1.72.0 |
| | | **15.0.1 (Path B — follow-up)** | peers astro ^7.5.0; deps vite ^8.4.2, @cloudflare/vite-plugin ^2.0.3; wrangler not required at runtime by the adapter |
| wrangler (devDep) | ^4.135.0 → 4.177.0 | keep ≥4.177.0 | satisfies adapter 14 peer ^4.125.0; override may be dropped when the nested exact pin disappears |
| zod | 3.25.76 (via astro) | 4.6.7 (via astro) | `src/content.config.ts` must be audited against zod-4 changes |

Path A keeps the wrangler-centered pipeline (smallest delta); Path B moves to the Cloudflare Vite-plugin pipeline (adapter 15), which is where Cloudflare's new Workers build system lives. Recommend Path A first, validate on Preview, then optionally move to Path B.

### 4.2 Compatibility and configuration changes to plan

1. **Node engines**: astro 7.5.8 requires node ≥22.23.4. CI uses `node-version: 22` in both workflows — at migration time pin `node-version: 22.23.4` (or newer) or rely on the latest 22.x resolution and verify. Local/CI Node below 22.23.4 must be upgraded first. (This session's sandbox runs 22.22.3 — one patch level short for 7.5.8; 7.4.x requires ≥22.22.0.)
2. **vite 6 → 8**: internal to astro, but any `vite` config keys in `astro.config.mjs` need review (current config uses only `site`, `output`, `trailingSlash`, `adapter` — minimal surface).
3. **zod 3 → 4** in `src/content.config.ts`: audit `z.object/z.string().uuid()/.regex()/.optional()/.nullable()` usage (all supported in v4), error-map differences, and `zod-to-ts` replacement behavior for content types. The 43 snapshots are static/trusted, and `tests/schema.test.mjs` (6 tests) directly exercises the config — it will catch API breaks.
4. **Adapter options**: verify `cloudflare()` option names (platformProxy, sessions KV warning, image service) against adapter 14/15 README; the current config passes no options, keeping this small.
5. **`output: "server"` + `trailingSlash: "ignore"`**: confirm unchanged semantics in astro 7; middleware contract unchanged.
6. **Wrangler config**: `wrangler.jsonc` unchanged; worker output shape may change under the vite-plugin pipeline — validate `dist/_routes.json` and headers behavior on Preview.
7. **Removed/deprecated APIs**: none used by this app (no `Astro.glob`, no legacy content collections, no `define:vars`, no view transitions) — grep evidence in §3.1.

### 4.3 Regression test matrix (full gate for the migration branch)

1. `npm install` clean; `npm ls` no invalid ranges.
2. `npm test` (19 tests incl. release-gate: CSP, consent, wrangler fail-closed flags, sitemap routes, download matrix, media path checks).
3. `npm run test:schema` (6 tests — zod 4 content-config validation).
4. `npm run check` — 0/0/0.
5. `npm run build` — Complete; verify `dist/_routes.json` exclusions and 56 HTML pages.
6. Dist audits: 44 JSON-LD blocks parse (homepage @graph + 43 Article); sitemap 66 unique locs; 100 internal hrefs resolve; /software/ 19 cards + featured; /workflows/ 23 cards; 87 images with alt; 29/29 download handler mapping.
7. `npm audit` — expected 0 or near-0 findings.
8. Only after authorization: Preview deploy + `scripts/verify-public-functionality.mjs` and `scripts/verify-preview-downloads.mjs` runtime checks + browser acceptance.

### 4.4 Rollback strategy

The migration lives entirely on `agent/astro7-security-upgrade`. If any gate fails irrecoverably, abandon the branch (nothing on the release branch changes); the release branch remains pinned to astro 5.18.2 + the documented override set. No squashing or force-pushes; every migration step is its own commit so individual steps can be reverted. If accepted, merge direction is migration branch → release-candidate branch → human review; `main` is never touched directly.

## 5. Rejected remediations (both rounds)

1. `npm audit fix --force` — installs astro 7.4.1 + adapter 15.0.1 blindly (and would also pair astro 7.4.1 with adapter 15 which peers ^7.5.0), bypassing the planned migration.
2. wrangler 4.177.0 → 3.107.3 — a major downgrade suggested by `npm audit` output for the *nested* copy; rejected (no downgrades; would break adapter 12 expectations).
3. zod 4 under astro 5 — breaks zod-to-ts peer `^3` and astro 5 content validation (§3.3).
4. Removing/renaming tests to greenlight anything — forbidden by task rules and never done.

## 6. Evidence

- Round 1 `npm audit --json`: `{low:1, moderate:3, high:9, critical:1, total:14}`; round 2 after wrangler override: **`{low:1, high:2, critical:1, total:4}`** (astro critical + adapter & zod high + adapter's own low advisory).
- Resolved packages verified across rounds: css-select, css-what, domutils, esbuild, sharp, svgo, undici, ws, wrangler (nested), miniflare (nested).
- `npm ls wrangler miniflare` after round 2: single `wrangler@4.177.0` (deduped) + `miniflare@5.20261217.1` (zod 4.6.6) — no nested 4.59.2/4.20260114.0 copies remain.
- Pairing facts: `npm view astro@7.5.8 engines dependencies.zod dependencies.vite`; `npm view @astrojs/cloudflare@{12.6.13,13.7.0,14.4.11,15.0.1} peerDependencies dependencies`; `npm view zod-to-ts@1.2.0 peerDependencies`.
- Reachability greps: `define:vars` 0; `astro:assets`/`astro:transitions` 0; server islands/`transition:` 0; MDX 0; `images` binding absent from `wrangler.jsonc`.
