# Architecture

## Objective
Rebuild the public Hostdebit Media website from a clean source repository while preserving its existing visual identity, published content, public URL paths, SEO behavior, media, and downloads.

## Proposed application
- Astro with TypeScript.
- Cloudflare Workers as the application runtime.
- Cloudflare D1 for the minimum public-facing relational data that remains necessary.
- Cloudflare R2 for original media and downloadable assets.
- Cloudflare Images only where existing image transformations need to be reproduced.

These are target design choices, not evidence that resources have been provisioned or connected.

## Public-only boundary
The rebuilt application must not contain:
- An administration UI or admin navigation.
- Admin login, sessions, roles, or admin authentication.
- Admin-only API endpoints or management actions.
- Editorial workflow, audit, revision, scheduling, or review interfaces.
- Dependencies whose only purpose is the removed administration system.

Public content publishing will be handled through a controlled source/data release process outside the website runtime.

## Runtime boundaries
Keep secrets in Cloudflare secret storage or local ignored environment files. Never commit credentials, tokens, production IDs, or secret values. The initial Worker configuration intentionally contains no D1 or R2 production bindings.

## Proposed request flow
1. Cloudflare receives the public request.
2. Astro resolves a static or server-rendered public route.
3. Public content is read from the validated content source.
4. Media and downloads are served through controlled public handlers.
5. Public forms validate input, apply abuse controls, and call approved external services.

## Migration principle
Inventory first, implement in preview, compare behavior, test redirects and assets, then request separate approval for any production cutover. Do not mutate the existing production Worker, D1, R2, DNS, or secrets during reconstruction.
