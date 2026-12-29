# Migration inventory — 2026-12-29

Status: read-only inventory snapshot. No production data or infrastructure was changed.

## Scope and source

Source inspected: Cloudflare D1 database `hdmedia-production`, current public content/revision/media/download tables, and the previously reviewed R2 object inventory. This document records observed values for migration planning; it is not a data export, backup, or migration script.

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

For each published entry, preserve at minimum: `id`, `full_path`, `content_type`, `published_at`, `public_modified_at`, `published_revision_id`, revision number, title, excerpt, Markdown/HTML body, image reference, SEO title, meta description, focus keyword, canonical, robots directive, and structured data.

The 43-entry metadata inventory was read successfully. Full article bodies still need a controlled export and record-level reconciliation before content is committed to this repository.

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

1. Export all 43 published records with their exact published revision bodies and SEO metadata into a local, checksummed, reviewable snapshot.
2. Reconcile the six identified image exceptions with current public rendering, review provenance, and media delivery rules.
3. Reconcile all 48 media records, 49 editorial R2 objects, and the 29 download records with exact object keys and checksums.
4. Enumerate all public article paths and compare them with a live crawl, sitemap, and internal links.
5. Resolve the five unclassified content types.
6. Reconstruct the authoritative D1 migration history and inspect public Worker SQL/Cron dependencies.
7. Import only into an isolated preview dataset/bucket after export validation.

## Safety boundary

All inspection in this snapshot was read-only. No D1 writes, R2 writes/deletes, Worker deployment, DNS changes, secret changes, or production configuration changes were performed. This snapshot is not a verified backup and must not be treated as one.
