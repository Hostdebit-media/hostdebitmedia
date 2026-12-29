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

## Public content route

The catch-all route `src/pages/[...path].astro` generates prerendered pages
from the published collection. It uses `content.full_path` as the route
source; it does not derive URLs from titles or snapshot filenames. Duplicate
published paths fail the static-path generation step, and the root path is
reserved for a dedicated homepage route.

The route renders `body_markdown` with `markdown-it` configured with raw HTML
disabled. This avoids executing HTML embedded in source Markdown. The original
`body_html` remains unused by the public renderer.

SEO output uses source title, description, canonical, robots, Open Graph and
Twitter fields when present. Missing title and description values fall back to
the published title and excerpt; canonical falls back to the configured site
origin plus the exact source path. No structured data or image URL is invented.

Because the application uses `output: "server"`, the content route explicitly
sets `prerender = true`: the local immutable snapshots are converted to static
pages during the build, rather than queried from D1 at request time.

This is the first route implementation, not a visual-parity release. It does
not yet recreate the global header, footer, navigation, templates, forms,
homepage, topic indexes, media/download handlers, or the original design
system. Those require their own verified inventories and components.

This stage does not connect to D1 at runtime, change production, or import
administration data.
