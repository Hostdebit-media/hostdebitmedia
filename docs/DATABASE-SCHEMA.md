# Public data model — proposal only

This document describes a target model, not an executable migration. It must be reconciled with exported production data, foreign keys, actual query patterns, and a tested restore before implementation.

## Candidate public entities
- content: published page/article records and stable slugs.
- content_versions: only if version history is required for reproducible content releases; otherwise keep versioning in Git.
- taxonomies: public topics/categories and their relationships.
- media: public media metadata and object references.
- downloads: public download metadata and R2 object references.
- redirects: explicit old-path to new-path mappings.
- newsletter_pending: short-lived confirmation state only if the current opt-in flow is retained.
- partnership_leads: only if a public partnership form is approved and enabled.

## Administration data excluded
Do not migrate admin_members, admin_ops_config as an admin table, editorial review queues, audit events, revision workflow state, scheduling controls, or admin-specific counters into the public application.

Any public defaults currently stored in admin_ops_config (for example site name and SEO defaults) must be extracted, reviewed, and moved to version-controlled public configuration before the old table is considered removable.

## Existing database facts requiring validation
The read-only inventory found 43 published content entries, 48 media records, 29 published downloads, and two redirect records. It also found legacy evidence/review tables and multiple migration registries. These counts are point-in-time observations, not migration guarantees.

## Mandatory safeguards
- Produce a complete schema and data export.
- Identify the authoritative migration registry.
- Inspect all foreign keys, views, triggers, indexes, and Worker SQL.
- Verify scheduled-publication and Cron dependencies before removing anything.
- Test import into a separate non-production database.
- Compare row counts and representative records.
- Run a restore test before any production migration.

No DROP, DELETE, ALTER, or production migration is authorized by this proposal.
