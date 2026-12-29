# Published content source snapshots

This directory contains 43 JSON snapshots of the exact currently published content revisions read from Cloudflare D1 on 2026-12-29.

Each record preserves:
- Public path, content ID, content type, status, version and publication timestamps.
- Exact published revision ID and number.
- Title, excerpt, Markdown body and rendered HTML body.
- Referenced media ID.
- SEO title, description, keywords, canonical, robots, social metadata and structured data.

Files are named by the stable D1 content ID so paths and slugs can be preserved independently of filenames.

## Integrity and usage

- The snapshot files were created from read-only D1 queries.
- The directory contains source snapshots, not an import-ready D1 dump.
- No admin users, credentials, secrets, or unpublished revisions are included.
- Keep these files immutable during transformation; create normalized Astro content separately.
- Validate the record count and compare body/metadata values before any preview import.
- This is not a complete database backup and has not been restore-tested.

The repository is public. These snapshots contain the already-published public editorial content and its public SEO metadata; do not add private editorial notes or sensitive production data here.
