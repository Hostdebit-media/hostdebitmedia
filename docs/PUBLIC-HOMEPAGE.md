# Public homepage

The root route is implemented in `src/pages/index.astro` and explicitly
prerendered at build time.

## Content source

The homepage reads the existing `contentSnapshots` collection through
`getPublishedContent()`. It does not query D1 at runtime or duplicate the
snapshot data.

- Workflow cards use published entries with `content_type = workflow-guide`.
- Software cards use published entries with `content_type = commercial-guide`.
- Resource cards use published entries with `content_type = resource-library`.
- The recent list is sorted by public modification date, then publication date,
  then source revision creation date.
- Every card links to the exact `content.full_path` stored in the snapshot.

The homepage shows up to three cards per category and four recent entries.
Categories with no matching published records are omitted. No article titles,
descriptions, counts, dates, or destinations are fabricated.

## SEO and rendering

The root page uses the shared `SiteLayout`, the canonical URL
`https://hostdebitmedia.com/`, and a concise description based on the existing
brand positioning. It does not render source HTML or introduce a new client
runtime.

## Scope and verification

This is a first functional homepage implementation based on the verified
information architecture and available published content types. It is not a
pixel-perfect reproduction: exact original imagery, font assets, measured
colors/spacing, analytics consent behavior, newsletter integration, and
screenshot comparison remain outstanding.

No production Worker, D1 database, R2 bucket, DNS record, secret, or production
deployment was changed. Build and `astro check` must pass before merge or
deployment.
