# Astro content collections

## Source and scope

The `contentSnapshots` collection reads the immutable JSON exports in
`migration/source-content/*.json`. Each file is a published-revision snapshot
exported from Cloudflare D1. The nested JSON structure is retained:

- `content`: stable D1 ID, exact public path, publication state and flags.
- `published_revision`: revision ID/number, title, excerpt, Markdown, HTML,
  image reference and creation timestamp.
- `seo`: SEO, canonical, robots, social and structured-data fields.

The collection validates the actual source shape with Astro's Zod integration.
Unknown properties are preserved with `passthrough()` so adding source metadata
does not silently discard it.

## Path and identity rules

- JSON filenames are the stable D1 content IDs.
- `content.id` is the content identity; `published_revision.id` identifies
  the exact revision.
- `content.full_path` is the canonical source route path and must remain
  unchanged. It is an absolute path ending in `/`.
- Do not derive routes from filenames or titles.
- Filter to `content.status === "published"` when building public pages.

## SEO normalization

D1 stores `revision_seo.secondary_keywords` as TEXT. Current source values
include the literal JSON text `[]` and comma-separated keyword strings. The
helper `parseSecondaryKeywords()` normalizes both without mutating the source.
All other missing SEO values remain `null`; no metadata is invented.

## HTML and Markdown safety

- `body_markdown` is retained as source text. Render it with a configured
  Markdown pipeline that does not permit untrusted raw HTML by default.
- `body_html` is retained verbatim for comparison and migration fidelity.
  It must not be rendered with `set:html` until passed through an approved,
  maintained HTML sanitizer with an explicit allowlist.
- The current collection does not add an HTML sanitizer or execute source HTML.

## Usage

```ts
import {
  getPublishedContent,
  getPublishedContentByPath,
  getSeoMetadata,
} from "../lib/content";

const pages = await getPublishedContent();
const page = await getPublishedContentByPath("/software/example/");
if (page) {
  const seo = getSeoMetadata(page.data);
}
```

This stage only adds validated content access. It does not connect to D1 at
runtime, change production, create public routes, or import administration data.
