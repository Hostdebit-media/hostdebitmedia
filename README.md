# Hostdebit Media

Reconstruction of the public Hostdebit Media website.

## Objectives

- Preserve the existing public design, published content, and URL structure.
- Rebuild the application from a clean, documented codebase.
- Keep the new website public-facing: no administration interface, admin authentication, or admin-only API routes.
- Validate the rebuilt site in a preview environment before any production cutover.

## Proposed stack

- Astro
- TypeScript
- Cloudflare Workers
- Cloudflare D1 for public application data where required
- Cloudflare R2 for media and downloadable files

The exact dependency versions, runtime bindings, data model, and deployment configuration must be validated before implementation.

## Safety and deployment boundaries

This repository is a reconstruction project. Creating or changing files here does not authorize changes to the existing Cloudflare production Worker, D1 database, R2 bucket, DNS, or production configuration.

No production deployment or infrastructure mutation is part of the initial scaffold.

## Project status

Initial repository setup. Existing production behavior and content must be inventoried and reproduced in preview before any migration or cutover.

See `docs/` for the architecture, route inventory, technical specifications, data model, content migration, SEO, and deployment plan as these documents are added.
