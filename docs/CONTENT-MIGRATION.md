# Content migration plan

## Source of truth
The current production Worker bundle is not a substitute for the original source repository. Reconstruct content from verified public records and controlled D1/R2 exports; do not infer missing content from page appearance alone.

## Migration sequence
1. Crawl all public URLs and capture status, canonical, metadata, rendered content, and internal links.
2. Export published content records and identify the exact revision used by each public page.
3. Export taxonomy and redirect mappings.
4. Inventory media references and download objects.
5. Compare database content with rendered public pages.
6. Import into an isolated preview dataset or version-controlled content collection.
7. Verify every migrated URL and asset.

## Content integrity
Preserve titles, body content, slug/path, publication dates, author/byline where present, excerpts, metadata, schema markup, image captions/alt text, and download associations. Flag conflicts for manual review rather than silently choosing a version.

## Exclusions
Do not migrate admin users, admin credentials, editorial queues, audit history, internal review notes, or administrative configuration as runtime tables.

## Sign-off
Migration is complete only after record-level reconciliation, route-level checks, and visual review. Production data remains untouched until a separate approved migration plan exists.
