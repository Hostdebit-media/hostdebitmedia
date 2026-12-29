# Media and downloads

## Observed inventory
The earlier read-only inventory identified 78 R2 objects: 49 editorial/media objects and 29 downloadable files. The observed D1 inventory included 48 media records and 29 published downloads. Reconcile these counts against a fresh object listing and database export before migration.

## Media behavior to preserve
- Existing public media URLs and supported variants.
- Image dimensions/crops used by the current site.
- Approved public media only.
- Correct content-type, cache policy, and safe response headers.
- Stable references from published content.

The current implementation was observed to use variants such as thumb (320), card (640), article (1280), and social (1200×630). Confirm exact output dimensions and crop behavior with representative samples before reproducing them.

## Download behavior
- Preserve public download URLs and filenames where possible.
- Serve only published records.
- Resolve object keys server-side; never expose internal storage keys.
- Set safe Content-Disposition and Content-Type headers.
- Return deliberate 404 responses for missing or unpublished files.

## Migration safeguards
Create and verify a complete object inventory, record object sizes and checksums where available, copy to a separate preview bucket, and test downloads end-to-end. No production R2 object may be overwritten or deleted during preview work.
