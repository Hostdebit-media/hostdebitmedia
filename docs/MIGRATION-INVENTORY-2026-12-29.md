# Migration inventory — 2026-12-29

Status: read-only inventory snapshot. No production data or infrastructure was changed.

## Scope and source

Source inspected: Cloudflare D1 database `hdmedia-production`, current public content/revision/media/download tables, and the previously reviewed R2 object inventory. This document records observed values for migration planning; it is not a database export, backup, or migration script.

## Published content

The current published dataset contains 43 non-archived entries with a published revision. Each was joined to its exact published revision and its SEO record.

| Content type | Published entries |
|---|---:|
| commercial-guide | 18 |
| workflow-guide | 18 |
| resource-library | 2 |
| unclassified | 5 |
| **Total** | **43** |

Five entries still have the legacy `unclassified` content type and need an explicit content-model decision before migration:

- `/software/planable-vs-recurpost/`
- `/workflows/client-onboarding-email-template/`
- `/workflows/client-sign-off-template/`
- `/workflows/client-welcome-packet-template/`
- `/workflows/website-content-checklist-template/`

For each published entry, the source snapshot preserves: `id`, `full_path`, `content_type`, publication timestamps, revision ID/number, title, excerpt, exact Markdown and HTML bodies, image reference, SEO title, meta description, keywords, canonical, robots directive, social metadata, and structured data.

**Export status:** all 43 published revisions were read from D1 and committed as individual JSON source snapshots under [`migration/source-content/`](../migration/source-content/). The directory currently contains 43 records (~1.44 MB). A sample file was read back from GitHub and its Markdown/HTML lengths and SEO object were verified. This verifies repository presence and a sample read-back, not a full independent checksum comparison or a restorable D1 backup.

### Migration-side content taxonomy decision (2026-12-31)

The five legacy `unclassified` records now receive explicit display/listing types through `getEffectiveContentType()` in `src/lib/content.ts`. The immutable D1 source snapshots are unchanged.

| Public path | Source type | Migration-side type |
|---|---|---|
| `/software/planable-vs-recurpost/` | unclassified | commercial-guide |
| `/workflows/client-onboarding-email-template/` | unclassified | workflow-guide |
| `/workflows/client-sign-off-template/` | unclassified | workflow-guide |
| `/workflows/client-welcome-packet-template/` | unclassified | workflow-guide |
| `/workflows/website-content-checklist-template/` | unclassified | workflow-guide |

Expected public taxonomy after overrides: 19 commercial guides, 22 workflow guides, and 2 resource-library entries (43 total). This classification is a presentation/migration mapping, not a write-back to Production D1.

### Record-level Preview parity verification (2026-12-31)

- All 43 published snapshots were checked against their Preview routes.
- 43/43 returned HTTP 200.
- 43/43 passed title, H1, meta description, canonical URL and Preview `noindex,nofollow` checks.
- The homepage category assertions passed: 19 commercial guides, 22 workflow guides and 2 resource-library entries.
- A normalized text audit compared source `body_html` with the HTML rendered from `body_markdown`: 43/43 records compared, average source-word coverage 100%, zero records below 97%.
- This verifies textual content parity between the two preserved source representations. It does not establish pixel-perfect visual parity, identical HTML markup, or image approval.

## Media and image review status

Observed media records: 48.

| Media review status | Records |
|---|---:|
| approved | 37 |
| pending | 10 |
| no review record | 1 |

The image references attached to the 43 currently published revisions are not all approved:

| Status of image referenced by a published revision | References |
|---|---:|
| approved | 37 |
| pending | 5 |
| no review record | 1 |

The six affected published entries have now been identified:

| Public path | Image status | Notes |
|---|---|---|
| `/software/content-snare-alternatives/` | no review record | R2 object exists in the media inventory; review metadata is absent. |
| `/software/planable-vs-recurpost/` | pending | Original editorial graphic. |
| `/workflows/client-onboarding-email-template/` | pending | Original editorial graphic. |
| `/workflows/client-sign-off-template/` | pending | Original editorial graphic. |
| `/workflows/client-welcome-packet-template/` | pending | Original editorial graphic. |
| `/workflows/website-content-checklist-template/` | pending | Original editorial graphic. |

This is a migration blocker to investigate, not a reason to silently approve or discard assets. Compare current public rendering and media delivery behavior, inspect provenance/usage rights, then decide whether each image needs approval, replacement, or an evidence-backed exception. Do not expose pending media merely because a published revision references it.

The earlier R2 inventory found 49 editorial/media objects. Reconcile this object count against the 48 `media` records and the separate `media_assets` table before copying objects. Do not assume `media` and `media_assets` are interchangeable.

## Downloads

The D1 inventory contains 29 download records, all observed with a non-null `published_at` value. Preserve IDs, R2 object keys, filenames, MIME types, versions, landing paths, and references embedded in published Markdown/HTML.

Do not rename or overwrite objects during preview migration. Check every referenced download against the R2 object listing and test its public response headers and content.

## Redirects

Two enabled permanent redirects were observed:

- `/favicon.ico` → `/favicon.svg` (301)
- `/feed/` → `/rss.xml` (301)

Preserve these unless a route-level crawl demonstrates a deliberate replacement.

## Schema and migration risks

The database contains separate `d1_migrations` and `schema_migrations` registries. Their authority and relationship remain unresolved. Do not generate a production migration or drop either registry until the migration history is reconstructed.

The database also contains:
- Two content backup tables and one recovery snapshot.
- Legacy evidence/review tables.
- Editorial review and scheduling tables.
- Download dependency views and protective triggers.
- Foreign-key relationships between published entries, revisions, media, downloads, scheduled publications, and publication events.

The public-only target must retain only data required to render public pages and serve approved media/downloads or operate explicitly retained public forms. However, no table should be removed based solely on its name. Inspect every Worker query, foreign key, trigger, view, and Cron dependency first.

## Next migration tasks

1. Reconcile the six identified image exceptions with current public rendering, review provenance, and media delivery rules.
2. Reconcile all 48 media records, 49 editorial R2 objects, and the 29 download records with exact object keys and checksums.
3. Enumerate all public article paths and compare them with a live crawl, sitemap, and internal links.
4. Resolve the five unclassified content types.
5. Reconstruct the authoritative D1 migration history and inspect public Worker SQL/Cron dependencies.
6. Import normalized content only into an isolated preview dataset/bucket after export validation.

## Safety boundary

All inspection in this snapshot was read-only. No D1 writes, R2 writes/deletes, Worker deployment, DNS changes, secret changes, or production configuration changes were performed. This snapshot is not a verified database backup and must not be treated as one.
