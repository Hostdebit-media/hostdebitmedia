# Public design system — first implementation

## Evidence and fidelity

The live homepage was inspected on 2026-12-29. The observed information architecture includes:
- A brand header with topic discovery and primary navigation.
- Search and newsletter entry points.
- A mobile navigation disclosure.
- Editorial pages with clear title, summary and update metadata.
- A multi-column footer with Explore, Topics, Publication and Connect groups.

The public homepage's exact CSS tokens, fonts, spacing values, responsive breakpoints and article-page styling have not yet been measured. The values in this first implementation are therefore a coherent provisional system, not a claim of pixel-perfect reproduction. Replace them only after collecting representative desktop and mobile screenshots and inspecting computed styles.

## Shared components

- `src/layouts/SiteLayout.astro`: document shell, SEO metadata slots, header/footer and global stylesheet.
- `src/components/SiteHeader.astro`: brand wordmark, topic links, primary navigation, search/newsletter links and responsive menu.
- `src/components/SiteFooter.astro`: Explore, Topics, Publication and Connect navigation groups.
- `src/styles/site.css`: design tokens, typography defaults, content width, links, buttons, prose styles, focus states and reduced-motion behavior.

## Design tokens

The first-pass token set is centralized in `site.css`:
- Ink, muted text, paper, canvas, line, brand, accent and focus colors.
- System sans-serif body typography and Georgia display typography.
- 1160px general content width and 760px reading width.
- Small/medium radii and a restrained surface shadow.

These are implementation defaults pending visual measurement.

## Article template

The catch-all published-content route uses the shared shell and adds:
- Breadcrumbs derived from the original content path.
- Content-type eyebrow, title, excerpt and publication/update dates.
- A readable article column and a compact editorial callout.
- Responsive single-column behavior on narrower screens.

Markdown rendering keeps raw HTML disabled. The source `body_html` remains preserved but is not rendered.

## Known gaps before visual-parity sign-off

- Verify exact wordmark/logo asset and font families.
- Compare header and footer against desktop/tablet/mobile captures.
- Reproduce the existing analytics consent UI and its persistence/consent semantics only after its current implementation is mapped.
- Build and verify homepage, software/workflow/template indexes, topic pages, static policy pages and form flows.
- Verify all navigation targets and route collisions against a complete crawl.
- Add source-backed image handling once the media mapping and public delivery URLs are known.
- Run `npm run check` and `npm run build` in an environment with dependency access.

## Safety and production boundary

No Cloudflare production Worker, D1, R2, DNS or secrets were changed. No administration UI or admin endpoints were added. This is a preview implementation on the feature branch only.
