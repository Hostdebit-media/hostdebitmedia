# Preview deployment and rollback

## Current boundary
This repository setup does not create Cloudflare resources, configure production bindings, deploy a Worker, modify DNS, or change the active production service.

## Preview-first sequence
1. Install dependencies and generate a lockfile after confirming compatible package versions.
2. Run Astro type checks and production build locally.
3. Configure a separate preview Worker and isolated test data/storage.
4. Deploy preview only after explicit authorization and review of the exact target resource.
5. Run route, content, media, download, SEO, performance, and security checks.
6. Record results and obtain separate approval before proposing production cutover.

## Production cutover gate
A production cutover requires a written plan covering exact Worker, D1, R2, secrets, routes, DNS, data migration, monitoring, and rollback steps. It must include a verified backup and tested restoration path.

## Rollback
Define a known-good Worker version, database recovery point, object-storage recovery plan, DNS/route restoration steps, and post-rollback validation before cutover. A database export that has not been downloaded and restore-tested is not a verified backup.

## Prohibited without separate approval
- Production deployment or traffic shifting.
- Production D1 schema/data mutations.
- Production R2 overwrites or deletions.
- DNS, route, secret, or binding changes.
- Removal or disabling of existing production Cron behavior.
