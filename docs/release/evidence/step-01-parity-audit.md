# Step 01 — Editorial parity audit

Date: 2026-12-31 (UTC)
Repository: Hostdebit-media/hostdebitmedia
Working branch: `feat/astro-content-collections`
Branch head observed: `2a47247b835550175a341e7aab74b7b56214ba76`
Preview Worker: `hostdebitmedia-preview`

## Commands / API evidence actually obtained

- GitHub branch ref GET returned `refs/heads/feat/astro-content-collections` at `2a47247b835550175a341e7aab74b7b56214ba76`.
- GitHub commits GET for branch (per_page=5) returned the following five commits, newest first:
  1. `2a47247b835550175a341e7aab74b7b56214ba76` — `test: align start here assertions with newsletter CTA`.
  2. `553c6036819a47bd0c0731b2a322144fee2440d3` — `fix: restore start here editorial parity and newsletter CTA`.
  3. `55a380e6021cc54d75b28cc4b8c5f28930c64411` — `fix: restore updated resources on topic hubs`.
  4. `0d4a20daf5689019668ed168af9ac135142ad13f` — `fix: close newsletter navigation conditional`.
  5. `ac40be22e9f6e43886267252728bf19ef0ab3fd2` — `fix: avoid self-linking disabled newsletter page`.
- GitHub Contents GET for `docs/release/go-live-state.json` returned HTTP 404 Not Found, proving that the state file did not exist on this branch at the time of inspection.
- A direct `git status` and local `git log -n 5` command could not be executed: the connected GitHub integration exposes remote repository APIs, not a local working tree or shell. The remote commit history above is the available substitute; no clean/dirty working-tree claim is made.
- GitHub compare API previously returned branch `feat/astro-content-collections` as 213 commits ahead and 0 behind `main`; this is a high-risk review scope and must not be merged blindly.
- Preview Worker architecture inspection showed Worker `hostdebitmedia-preview` deployed with isolated R2 bucket `hdmedia-media-preview` and no D1 binding reported. Production Worker remains separately bound to production D1/R2 and the `hostdebitmedia.com` custom domain. No Cloudflare mutation was performed.

## Parity findings (source and prior Production evidence)

| Area | Finding | Disposition |
|---|---|---|
| Start here | Branch correction removes the extra intro, restores learning-path links and the Newsletter CTA; stale test assertion was updated. | Source correction committed; Preview run #189 and Astro run #329 previously reported successful. Runtime page-by-page parity not independently re-read in this iteration. |
| Topics | V2 resource block is present in `src/pages/topics/[topic].astro`. | Text/link module restored; six page-image exceptions remain intentionally omitted under media review policy. |
| About / Editorial policy / How we evaluate | Main institutional content, contributor/methodology references are present in source according to prior code inspection. | Full runtime parity and all link destinations not proven in this iteration. |
| Software | Production contains a featured guide for Content Snare alternatives and image-backed listing cards; current generic `src/pages/[section].astro` does not provide that Production featured-guide module. | Confirmed source-level parity gap; no image inserted because no approved asset evidence. |
| Workflows | Categories and guide listings exist; exact item-by-item text/link parity has not been established. | Open; requires source-vs-Production comparison. |
| Homepage / global navigation | Homepage and navigation source exist; previous validation checked broad route/link health, not full editorial parity. | Open; requires complete page-level comparison. |

## Why Step 01 is BLOCKED

Acceptance requires a targeted code diff plus a reproducible page-by-page parity report. This iteration has reliable source-level evidence of a Software featured-guide gap, but does not have a complete authoritative content snapshot for every Production page or a fresh direct runtime read of the Preview pages. The original crawl/content baseline is also incomplete. Creating missing editorial content or selecting images without that evidence would violate the proof-only correction rule.

The connected GitHub integration does not expose a local git working tree, so the requested `git status` output is unavailable. This is not evidence of a clean tree.

## Required unblock actions

1. Obtain authoritative Production HTML/content exports (or equivalent complete source snapshots) for Software, Workflows, Topics, institutional pages, homepage and navigation.
2. Obtain fresh Preview runtime HTML for the corresponding routes, or a reproducible Preview crawl artifact tied to the current branch commit.
3. Compare titles, headings, text blocks, CTA destinations, card order, image references and canonical metadata.
4. Apply only differences directly supported by those artifacts; for Software, restore the featured guide text/link first and use an image only if the media registry establishes approval.
5. Run Astro validation and isolated Preview deploy/HTTP checks, save their logs, then update Step 01 to DONE only when every acceptance criterion is proven.

## Safety

No Production Worker, Production D1, Production R2, main branch, or PR merge was modified. Production approval remains false.

## Iteration — live Production vs current candidate (2027-01-01 UTC)

Read-only observations from the public Production pages and source inspection of `fix/newsletter-analytics-consent`:

| Area | Production public page | Candidate branch | Assessment |
|---|---|---|---|
| Homepage | Current page includes a featured workflow, software and template modules, recent updates, and an active newsletter subscription form. | `src/pages/index.astro` has a different section structure and ends with an RSS-only newsletter panel. | Editorial and conversion parity is not established; the homepage requires a section-by-section comparison before correction. |
| Contact | `/contact/` currently exposes a message form. | `src/pages/contact.astro` renders the form only when all Contact bindings and secrets are present; `wrangler.jsonc` keeps `CONTACT_ENABLED=false`. The current Preview Worker inspection also found no Turnstile secret binding. | Candidate deliberately fails closed. Do not enable until the Preview Turnstile secret is provisioned and the endpoint is validated without real submissions. |
| Newsletter | `/newsletter/` and the homepage currently expose subscription forms. | `src/pages/newsletter.astro` and the homepage keep subscriptions unavailable / RSS-only while `NEWSLETTER_ENABLED=false`. | Candidate deliberately fails closed. Its Preview D1 and rate-limit bindings are declared in Wrangler but runtime deployment and end-to-end tests are still outstanding. |
| Topics index | Candidate contains `src/pages/topics/index.astro` and `/topics/` in `src/pages/sitemap.xml.ts`. | The 81-row owner-provided current URL export did not include `/topics/`. | This is an export coverage discrepancy, not a missing sitemap source entry. Production accessibility of `/topics/` could not be confirmed by the public reader. |

The public reader exposed page content but not reliable HTTP status codes, response headers, or full redirect chains. These observations are content/parity evidence only, not an HTTP crawl.

The existing validation run `53139273578` on commit `fb12e78366bcabf95620b125710d1c94532aed52` completed successfully for unit/schema tests, Astro diagnostics and a production build. It did not deploy and does not validate the current Production-to-candidate runtime parity.

**Disposition:** Step 01 remains BLOCKED. Do not enable Contact or Newsletter, and do not treat the passing CI run as acceptance evidence for these live features. Restore the homepage modules and CTA destinations from authoritative Production content, then deploy to isolated Preview only after a separately approved deployment and preflight. Production remains untouched.

## Iteration — homepage and public archive parity corrections (2027-01-01 UTC)

Production reference pages were read directly:

- Homepage: https://hostdebitmedia.com/
- Software archive: https://hostdebitmedia.com/software/
- Workflows archive: https://hostdebitmedia.com/workflows/
- Start here: https://hostdebitmedia.com/start-here/
- About: https://hostdebitmedia.com/about/
- Editorial policy: https://hostdebitmedia.com/editorial-policy/
- Evaluation methodology: https://hostdebitmedia.com/how-we-test/
- Disclosures: https://hostdebitmedia.com/disclosures/

### Source corrections committed to `fix/newsletter-analytics-consent`

1. `src/pages/index.astro` now restores the documented Production homepage content hierarchy: original H1 and introduction, editorial profile CTA, Start here / Compare software actions, featured published software comparison, topic paths, editor's workflow pick, curated workflow and software cards, template library with the 18-worksheet toolkit CTA, recent updates and newsletter CTA.
2. Homepage cards use published snapshot records where available. The paths for the three workflow cards and three software cards were checked against the corresponding Production links; no fabricated content snapshot is inserted if a selected record is absent.
3. `src/pages/[section].astro` now restores the featured Content Snare alternatives guide module on the Software archive and excludes that item from the grouped list to avoid duplication. The evidence label explicitly says documentation-based research / proposed trials; no hands-on testing claim is introduced.
4. No editorial image was added: Production's image references still require a confirmed approved asset mapping. Existing media review constraints remain in force.

### Validation

GitHub Actions run #397, run ID `53140995398`, commit `abab1c4302ed74d2f948e9c76ff9857e69f928d3`, completed successfully:
- dependency installation: success;
- unit and schema tests: success;
- Astro diagnostics: success;
- production build (no deployment): success.

This was a validation-only workflow. It did not deploy the Worker or change Cloudflare resources.

### Remaining parity gaps / acceptance boundary

- The Software and Workflows archives still need a complete item-by-item check of ordering, card metadata and image references against Production. The Software featured text module is restored, but image parity is not.
- The institutional pages (About, Editorial policy, How we evaluate, Disclosures) and Start here have corresponding content in the candidate source; source inspection is not a substitute for deployed Preview HTML comparison.
- The global header/footer links are represented in candidate components, but runtime navigation parity remains unverified.
- Contact and Newsletter remain disabled in the candidate until their Preview bindings/secrets and isolated runtime checks are complete. The homepage newsletter CTA points to the information page; it does not imply subscription activation.
- No fresh Preview runtime HTML, HTTP status/header crawl, or browser interaction validation was possible without deploying the candidate. Preview deployment remains pending explicit authorization.

**Disposition:** Step 01 remains BLOCKED pending an approved isolated Preview deployment and route-by-route runtime acceptance. The homepage and Software featured-guide source gaps have been corrected; this is not a release approval. Production remains untouched.


## Iteration — archive ordering and approved media restoration (2027-01-01 UTC)

The live Production archive HTML was inspected directly for `/software/` and `/workflows/`. It establishes the editorial group order and item order used in this correction. Candidate source changes on `fix/newsletter-analytics-consent`:

1. `src/pages/[section].astro` now uses explicit path order arrays matching the live Production archive ordering: 19 Software records (including the featured item) and 23 Workflows records. Group membership was aligned for Planable vs RecurPost and the website content checklist so these cards do not fall into an unintended catch-all section.
2. Archive cards and the featured Software card now render images only through `getApprovedEditorialImage()` from `src/lib/media.ts`. This uses the existing editorial media allowlist; unapproved snapshot image IDs remain omitted.
3. `src/pages/index.astro` now uses the same approved-media helper for the featured comparison, featured workflow, and curated Software/Workflow cards.
4. The stale homepage Zapier destination was corrected to `/software/zapier-alternatives-small-agencies/`.

The public Production archive inspection confirms the displayed card order and the image-backed card pattern. The candidate implementation uses the existing approved media registry and existing `/media/editorial/` route. The actual candidate image responses and HTML rendering remain unverified without deploying the candidate.

GitHub Actions #401 (run ID `53142158791`) completed successfully on the archive-ordering commit `f510f4c26356a6aa580a79823369d5519cd508a6`. It predates the final homepage-image and group-membership commits and is not final validation evidence for the current branch head.

GitHub Actions #403 (run ID `53142203260`) was queued for current commit `eb3195a38495388f665e52df887adcdbf4242a9f` at the time of this update. Its result must be checked before acceptance.

**Disposition:** source-level archive parity has been materially improved, but Step 01 remains BLOCKED until current-head CI succeeds and the remaining route/media/runtime acceptance is addressed. No Preview or Production deployment, merge, Worker/D1/R2/DNS change was performed. Production approval remains false.
