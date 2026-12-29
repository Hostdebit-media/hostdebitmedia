# Technical specifications

## Functional scope
Reproduce the existing public website, including:
- Homepage, informational pages, topic pages, workflows, software and template directories.
- Published article/detail pages and their existing canonical paths.
- Search behavior, RSS, sitemap, robots.txt, and 404 handling.
- Public contact and newsletter flows, subject to security and provider validation.
- Published downloads and media delivery.

## Non-functional requirements
- Preserve current public URLs unless an explicit redirect is documented.
- Preserve page titles, descriptions, canonical URLs, structured data, indexability, and social metadata.
- Maintain responsive behavior, accessibility, and reasonable Core Web Vitals.
- Validate all public routes, assets, downloads, and forms in a preview environment.
- Use strict TypeScript and automated build/type checks.
- Do not expose secrets or internal infrastructure identifiers to clients.

## Technology baseline
Astro 5.x, TypeScript 5.x, @astrojs/cloudflare 12.x, and Wrangler 4.x are initial compatibility targets. Resolve and pin exact versions through package-lock.json after installing and validating the selected compatible release set.

## Security
- Validate and normalize all form input server-side.
- Apply Turnstile and rate limiting where justified.
- Use allowlisted content types and safe response headers for downloads.
- Avoid open redirects and path traversal.
- Do not expose storage keys or internal object metadata.
- Keep public endpoints independent of administration tables and permissions.

## Acceptance criteria
1. Production public routes are mapped and accounted for.
2. Visual comparison shows no unintended design regressions.
3. All published content and media references resolve.
4. SEO metadata and sitemap output are verified.
5. Redirect behavior is tested.
6. Forms and downloads pass functional and abuse-control tests.
7. No admin UI, admin route, admin API, or admin-only runtime dependency remains.
8. Preview validation is signed off before any production change is proposed.
