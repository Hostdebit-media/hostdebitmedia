# Dependency Security — Investigation, Safe Upgrades and Upgrade Plan

Date: 2027-01-01 (UTC)
Branch: `arena/f3cb2cd1-hostdebitmedia`
Baseline audited: HEAD `2fa7fb48116faf6c9b5fb761195c464049d9b2733` (audit report `final-audit-report-2027-01-01.md`, P2-1)
Method: `npm install --package-lock-only`, `npm audit --json`, `npm ls <pkg>`, `npm view <pkg>@<range> version`. No package was downgraded; no major upgrade was forced.

## 1. Result summary

| Metric | Before | After overrides |
|---|---|---|
| npm audit package findings | 14 (1 critical, 9 high, 3 moderate, 1 low) | **6 (1 critical, 5 high)** |
| Advisories resolved | — | 8 packages: `css-select`, `css-what`, `domutils`, `esbuild`, `sharp`, `svgo`, `undici`, `ws` |
| Regression validation | — | `npm test` 19/19, `npm run test:schema` 6/6, `npm run check` 0/0/0, `npm run build` Complete, `npm ls ws css-what` exit 0 |

The remaining 6 findings all require one coordinated major upgrade train (Astro 5 → 7 + adapter 12 → 15). They are documented in §4 with reachability analysis and in §5 as a dedicated upgrade plan.

## 2. Applied safe remediation (same-major, validated)

`package.json` `overrides` (committed; the repo does not commit a lockfile):

```json
"overrides": {
  "ws": "8.23.4",
  "css-what": "8.1.0",
  "undici@>=7.0.0 <7.30.1": "7.30.5",
  "sharp@>=0.34.0 <0.35.5": "0.35.6",
  "domutils@>=1.3.0 <=4.0.2": "4.1.2",
  "esbuild@>=0.27.3 <0.28.1": "0.28.2"
}
```

| Package | Was (instances) | Now | Severity | Direct/transitive path | Reachability in this app | Why safe |
|---|---|---|---|---|---|---|
| `ws` | 8.18.0 (miniflare 4 under nested wrangler@4.59.2 via @astrojs/cloudflare), 8.23.1 (miniflare 5 under wrangler@4.177.0) | 8.23.4 everywhere | 1 moderate + 6 high (memory disclosure / DoS, GHSA-58qx-3vcg-4xpx et al.) | transitive; dev/CI tooling only | Not shipped to the Worker runtime; never accepts inbound WebSocket traffic in the app code | Same-major patch (fixed 8.23.4); miniflare 5 already used ≥8.23.x |
| `undici` | 7.14.0 (miniflare 4) | 7.30.5 (selector limited to vulnerable 7.x; undici@8.13.x/8.14.x untouched — not vulnerable) | 28 advisories: 9 high, rest moderate/low (request smuggling, TLS validation bypass, cache poisoning, DoS) | transitive (wrangler/miniflare) | Dev/CI tooling only; app runtime `fetch` is Workers-native, not undici | Same-major patch to fixed 7.30.5; 8.x instances left alone |
| `sharp` | 0.34.5 (astro, miniflare 4) | 0.35.6 | 3 high (libvips/libheif/librsvg CVEs) | transitive (astro image service) | `astro:assets`/`Image` are not used anywhere in `src/` (grep-verified); no `/​_image` endpoint traffic | Same-minor bump to patched 0.35.6; miniflare 5 already uses sharp 0.35.x |
| `css-what` | 7.0.0 (svgo), (css-select chain) | 8.1.0 | 3 moderate (CSS injection / stack overflow) | transitive (svgo → css-select) | Build-time CSS selector parsing only; svgo runs during build, not at runtime | Same-major patch; css-select@6 already expects css-what 8 |
| `domutils` | 3.2.2 (css-select@6) | 4.1.2 | 2 high + 4 moderate (deep-nesting CPU/stack) | transitive (svgo → css-select) | Build-time only | Same-major patch; css-select 6 supports domutils 4 |
| `css-select` | 6.0.0 | unchanged 6.0.0 (finding cleared by css-what/domutils fixes) | high (via deps) | transitive | Build-time only | Cleared transitively |
| `svgo` | 4.1.0 | unchanged 4.1.0 (finding cleared via css-what fix) | moderate (via deps) | transitive (astro) | Build-time only | Cleared transitively |
| `esbuild` | 0.27.7 (astro) | 0.28.2 (selector limited to vulnerable ≥0.27.3 <0.28.1; vite's 0.25.12 and nested wrangler@4.59.2's pinned 0.27.0 untouched — both outside vulnerable range) | low (dev-server file read on Windows) | transitive | `astro dev` is never run in CI or on Windows in this project | Same-major patch to fixed 0.28.2; build re-validated |

Validation after overrides: `npm install` clean; `npm ls` exit 0 (no invalid ranges); `npm test` 19/19; `npm run test:schema` 6/6; `npm run check` 0 errors/0 warnings/0 hints; `npm run build` Complete; `npm audit` re-run → 6 findings (was 14). No advisory above is marked resolved without this re-run.

## 3. Rejected remediations (and why)

1. **`npm audit fix --force`** — would install `astro@7.4.1` (double major), `wrangler@3.107.3` (a *downgrade* of the direct devDependency 4.177.0) and `@astrojs/cloudflare@15.0.1` in one blind step. Rejected: untested breaking changes + a downgrade.
2. **Wrangler 4.177.0 → 3.107.3** (npm audit's suggested "fix") — rejected: it is a major downgrade that would also break the nested dependency expectations of `@astrojs/cloudflare@12` and the wrangler v4 config features used by `wrangler.jsonc`.
3. **`zod` → 4.6.6 under Astro 5** — rejected: Astro 5, `zod-to-ts@1.2.0` and `zod-to-json-schema@3.25.2` require the zod 3 API (`src/content.config.ts` and content-collection validation run through it). A scoped nested override under `miniflare@4` was also considered and rejected as forcing an incompatible major.

## 4. Remaining findings (deferred — require the Astro 7 upgrade train)

| Package | Installed | Severity | Fixed in | Upgrade impact | Reachability in this application |
|---|---|---|---|---|---|
| `astro` | 5.18.2 (direct) | **critical** + 12 more (5 high, 5 moderate, 2 low) | 7.4.1 (no fixed 5.x/6.x for all) | Double major 5 → 6 → 7: config/content-collections API changes, Node ≥ 20 requirement, adapter pairing | Verified **not reachable** in current usage: no `define:vars` (grep 0), no server islands, no `transition:*`/View Transitions, no MDX/JSX rendering, no spread-props with dynamic attribute names, no dynamic tag names, no `astro:assets`/`Image` (so the `/​_image` endpoint is unused), no prerendered-error-page fetch path with attacker-controlled Host, static `output` pages + fail-closed API routes. The critical AVIF RExec advisory requires the image-optimization endpoint. Residual risk: **low**, but the critical flag requires a planned upgrade. |
| `@astrojs/cloudflare` | 12.6.13 (direct) | high | 15.0.1 (pairs with astro 7; no same-major fix) | Major 12 → 15 with the astro 7 train | The advisory (GHSA-88gm-j2wx-58h6, SSRF via redirect following in the image-binding-transform endpoint) requires a Cloudflare `images` binding — `wrangler.jsonc` configures none, and no image service is enabled in `astro.config.mjs`. Not reachable today. |
| `wrangler` (nested copy) | 4.59.2 pulled by `@astrojs/cloudflare@12` (the direct devDependency `wrangler@4.177.0` is **not** flagged) | high | cleared by `@astrojs/cloudflare` ≥ 14/15 pairing | Clears with the adapter upgrade | Dev/CI tooling only; never shipped to the Worker runtime. |
| `miniflare` (nested copy) | 4.20260114.0 under the nested wrangler | high (via vulnerable zod; ws instance already fixed by override) | fixed miniflare ≥ 4.20260120.1 for ws; the zod chain needs miniflare 5 | Clears with adapter/wrangler upgrade train | Local dev emulation only; not exercised by `npm test`/`check`/`build`/CI. |
| `zod` | 3.25.76 (via astro) | high (GHSA-mrhx-c7xc-m3w5) | 4.6.6 (astro 7 ships zod 4) | Astro 7 upgrade; content config may need zod-4 API adjustments | Build-time validation of local, trusted migration snapshots only; no runtime request data passes through zod (API routes validate manually). Not reachable at runtime. |
| `zod-to-ts` | 1.2.0 (via astro) | high (via zod) | resolved with the zod/astro upgrade | Same train | Build-time only. |

## 5. Dedicated upgrade plan (for a separate, authorized PR)

1. Create an isolated branch; upgrade `astro@^7`, `@astrojs/cloudflare@^15`, align `wrangler` (devDependency) to the version required by adapter 15, let `zod` resolve to 4.x via astro.
2. Review Astro 6 and 7 release notes for breaking changes relevant to this repo: `output: "server"` behavior, content-collection config API (`src/content.config.ts`), `trailingSlash`, middleware contract, adapter config.
3. Migrate `src/content.config.ts` if zod-4 API changes apply (`.uuid()`, `.regex()`, error map usage).
4. Re-run the full regression suite (`npm test`, `npm run test:schema`, `npm run check`, `npm run build`), the dist-level JSON-LD/SEO audits, and `npm audit` (expect 0 or near-0 findings).
5. Re-run `scripts/verify-public-functionality.mjs` expectations against the built output (source-level), then request a Preview deployment for runtime acceptance.
6. Only after Preview acceptance, request human review for the Production path. Production approval remains false until then.

## 6. Evidence

- `npm audit --json` before: metadata `{low:1, moderate:3, high:9, critical:1, total:14}` (saved in this session transcript; counts reproduced here).
- `npm audit --json` after overrides: `{low:0, moderate:0, high:5, critical:1, total:6}`; resolved packages `css-select, css-what, domutils, esbuild, sharp, svgo, undici, ws`.
- Regression: `npm test` → `# tests 19 # pass 19 # fail 0`; `npm run test:schema` → `# tests 6 # pass 6 # fail 0`; `npm run check` → 0/0/0 across 55 files; `npm run build` → Complete.
- Reachability greps: `define:vars` 0 hits; `astro:assets`/`astro:transitions` 0 hits; `server:island`/`transition:` 0 hits; MDX 0 hits; `images` binding absent from `wrangler.jsonc`.
