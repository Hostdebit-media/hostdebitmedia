# Public routes inventory

This inventory combines the earlier read-only route baseline with routes confirmed in the Astro implementation. It is not the complete 81-URL historical reconciliation; the original crawl export is still required to prove legacy URL parity.

## Observed public routes
- /
- /about
- /advertise
- /advertise/thanks
- /contact
- /disclosures
- /editorial-policy
- /how-we-test
- /newsletter
- /newsletter/confirm
- /newsletter/privacy
- /robots.txt
- /rss.xml
- /search
- /sitemap.xml
- /software
- /start-here
- /templates
- /templates/client-approval-workflow-tracker
- /templates/client-intake
- /templates/client-onboarding
- /templates/client-onboarding-questionnaire
- /templates/digital-agency-client-intake-form
- /templates/monthly-client-reporting
- /tools/agency-software-cost-calculator
- /topics/
- /topics/[topic]
- /workflows
- /downloads/[id]
- /media/[id]
- /media/[id]/[variant]
- /media/[id]/[variant]/[filename]
- /api/contact
- /api/newsletter/subscribe
- /api/newsletter/confirm
- /api/partnerships

## Framework/runtime routes observed
- /_server-islands/[name]
- /_image
- /404
- /[...path]

Framework-generated routes must be re-evaluated against the selected Astro configuration; do not reproduce internal routes blindly.

## Required next inventory
For each route record: status code, canonical URL, template, content identifier, title, description, robots directive, structured data, inbound links, redirect target, and representative screenshot. Crawl dynamic article and topic paths before implementation.

## Explicit exclusion
All administration pages, admin authentication endpoints, and admin-only APIs are excluded from the rebuilt public application.
