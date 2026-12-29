# SEO and redirects

## Preservation requirements
- Keep existing public URL paths and trailing-slash behavior.
- Preserve title, meta description, canonical, robots directives, Open Graph, social cards, and structured data.
- Preserve XML sitemap and RSS coverage.
- Preserve robots.txt directives after reviewing them for the rebuilt architecture.
- Maintain internal links and breadcrumb relationships.

## Redirect inventory
The read-only database review found two redirect records. Export and inspect both records, then test source and destination paths. Do not assume these are the only redirects; compare against crawl data, Search Console exports where available, and server logs.

## Validation
- Crawl old and preview sites.
- Compare URL sets and status codes.
- Verify canonical and hreflang behavior if present.
- Check sitemap URLs return indexable 200 responses.
- Test redirect chains, loops, and destination relevance.
- Verify no admin or preview-only URLs are indexable.

No DNS or production redirect changes are part of this repository setup.
