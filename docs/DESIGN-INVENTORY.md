# Public design inventory

Status: initial observation of the live homepage only. This is a structural content inventory, not a pixel-accurate design specification.

## Source reviewed

- Public homepage: https://hostdebitmedia.com/
- Observed page title: "Software & Workflows for Small Agencies | Hostdebitmedia"
- Observation date: 2026-12-29

Direct page retrieval for several article/category URLs was not available during this pass. Do not treat this homepage review as a complete site-wide design audit.

## Homepage structure observed

1. **Global header**
   - Hostdebitmedia wordmark/brand link.
   - Topic navigation: Client onboarding, Client reporting, Content approvals.
   - Primary navigation: Software, Workflows, Templates, Start here.
   - Search and newsletter entry points.
   - Responsive menu affordance.

2. **Analytics consent**
   - Optional analytics notice.
   - Explicit Reject analytics and Allow analytics actions.
   - Privacy information link.
   - Analytics remains off until consent is granted, according to the visible notice.

3. **Hero**
   - Eyebrow: "The Agency Field Guide".
   - Main headline: "Software, workflows and templates for small digital agencies."
   - Supporting independent editorial positioning.
   - Editorial profile link.
   - Primary calls to Start here and Compare software.
   - Three topic entry points.

4. **Featured editorial content**
   - A published comparison feature with category, title, excerpt, updated date and read action.

5. **Workflow discovery**
   - Section introducing practical workflows.
   - Topic guide cards for onboarding, reporting and content approvals.
   - Editor's starting point and featured workflow card.
   - Additional workflow cards with reading-time metadata.

6. **Software discovery**
   - Software guide cards with comparison-focused excerpts.

7. **Template library**
   - Template directory entry point.
   - Featured Agency Operations Toolkit download.
   - Individual downloadable templates with format and no-sign-up labels.

8. **Editorial methodology**
   - Link to methodology.
   - Three visible principles: documented claims, hands-on evidence, fit for small agencies.

9. **Recently updated**
   - Ordered list of recently updated guides and their dates.

10. **Newsletter**
    - Value proposition, email field, consent checkbox and submit action.
    - Confirmation step and privacy link.
    - Progressive-enhancement message when JavaScript verification is unavailable.

11. **Footer**
    - Brand statement.
    - Explore, Topics, Publication and Connect link groups.
    - Privacy and RSS links.
    - Analytics preferences control.

## Rebuild requirements

- Preserve the observed information architecture and hierarchy.
- Preserve the exact public navigation labels and route targets after crawl validation.
- Preserve featured-content order and update dates from source data.
- Preserve the analytics consent default and explicit consent controls; do not silently enable analytics.
- Preserve newsletter opt-in/confirmation behavior only after its existing server flow is fully mapped.
- Preserve template file formats, download labels, and no-sign-up messaging where accurate.
- Keep the editorial methodology and policy pages discoverable.

## Still required for visual parity

The following have not yet been measured or verified:
- Exact font families, font weights, type scale, line heights and letter spacing.
- Color tokens, borders, radii, shadows and iconography.
- Container widths, grid columns, spacing scale and responsive breakpoints.
- Header, menu, cards and footer behavior at mobile/tablet/desktop widths.
- Article, category, template, search, forms, consent and 404 page templates.
- Image crop/ratio and responsive image behavior.
- Focus states, keyboard navigation, reduced-motion behavior and accessibility contrast.

Do not invent these values. Capture representative desktop and mobile screenshots and inspect the existing public styles before implementing design tokens.
