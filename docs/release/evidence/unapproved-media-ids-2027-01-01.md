# Six unapproved media IDs — evidence review and disposition

Date: 2027-01-01 (UTC)
Branch: `arena/f3cb2cd1-hostdebitmedia`
Classification: **BLOCKED BY EXTERNAL REQUIREMENT** — a completed human image review (reviewer + review timestamp) recorded in the image-review registry is required before these assets may be exposed. No allowlist change was made.

## Decision

The six image IDs are **not** added to `src/lib/media.ts`. The governing evidence is the repository's own migration manifest (`docs/MEDIA-MIGRATION-MANIFEST.md`), whose rules state:

- Rule 3: "Do not infer approval from object existence, file naming, or an editorial credit string."
- Rule 4: "Preserve pending and unreviewed image states in migration metadata. Do not silently promote them to approved."
- §3 "Image review exceptions" (2026-12-29 audit of D1 `hdmedia-production` / R2 `hdmedia-media-production`): five of the six are **Pending**; the Content Snare asset has **no review record** ("Keep this asset on hold pending visual/provenance review").
- The five pending records carry provenance *claims* (`editorial-upload`, credit `Hostdebitmedia`, rights `Original editorial graphic`) but "no reviewer or review timestamp is recorded… provenance claims, not a completed approval event."
- The Preview bucket intentionally contains only the 37 approved images; the six objects were **not copied** and return HTTP 404 by design ("do not expose them before review"). Adding allowlist entries now would therefore also create broken image/OG references at runtime.

Live Production serves these images via `/media/<id>/card/` regardless of review state; the candidate deliberately gates delivery behind the review registry. This is a documented, intentional deviation from Production.

## Per-ID evidence

| # | Content page (published snapshot) | Candidate source reference | Live Production URL | R2 object / format | Review state | Dimensions | Copyright/editorial evidence |
|---|---|---|---|---|---|---|---|
| 1 | `/software/content-snare-alternatives/` (`migration/source-content/89ae8e33-18e2-4513-bbe5-a98c0e9e294f.json`, `published_revision.image_id` matches) | manifest §2/§3; snapshot image_id | `https://hostdebitmedia.com/media/a19399b0-5971-40d6-abcb-1d53f25d7171/card/` (og uses `/social/`) | `editorial/a19399b0-…/original` + unreviewed `fallback.webp` | **No review record** — hold | Not available in repository evidence | None: no media row review record at all; even the fallback object has no review record |
| 2 | `/software/planable-vs-recurpost/` (`migration/source-content/cabe9292-510e-4dc9-b0bf-9cd73f204795.json`) | manifest §3 row; snapshot image_id | `https://hostdebitmedia.com/media/7fba4228-765b-4a70-afa6-a8c4905cfa03/card/` | `…/planable-vs-recurpost-hostdebitmedia.webp` | **Pending** | Not available in repository evidence | Provenance claims only: source `editorial-upload`, credit `Hostdebitmedia`, rights `Original editorial graphic`; **no reviewer/timestamp** |
| 3 | `/workflows/client-sign-off-template/` (`migration/source-content/42433a6d-47dd-4bed-89a9-bbc2b4119fcc.json`) | manifest §3 row; snapshot image_id | `https://hostdebitmedia.com/media/fc4b5963-7a54-41b9-b76c-bddadd83b27c/card/` | `…/client-sign-off-template-hostdebitmedia.webp` | **Pending** | Not available in repository evidence | Same provenance claims, no completed review |
| 4 | `/workflows/client-welcome-packet-template/` (`migration/source-content/71e7b578-1dd0-4ab1-88aa-18702e2207c8.json`) | manifest §3 row; snapshot image_id | `https://hostdebitmedia.com/media/c2f80198-1747-49e3-bd8b-e5f95b559daf/card/` | `…/client-welcome-packet-template-hostdebitmedia.webp` | **Pending** | Not available in repository evidence | Same provenance claims, no completed review |
| 5 | `/workflows/client-onboarding-email-template/` (`migration/source-content/b166ae25-d46f-4947-8f85-51f8067464c1.json`) | manifest §3 row; snapshot image_id | `https://hostdebitmedia.com/media/156263e2-735c-46b8-b148-0b39920e0d56/card/` | `…/client-onboarding-email-template-hostdebitmedia.webp` | **Pending** | Not available in repository evidence | Same provenance claims, no completed review |
| 6 | `/workflows/website-content-checklist-template/` (`migration/source-content/ce8c76bb-334b-43d6-b932-e715207d42c5.json`) | manifest §3 row; snapshot image_id | `https://hostdebitmedia.com/media/f924432d-2603-4082-a681-cc970c0c6521/card/` | `…/website-content-checklist-template-hostdebitmedia.webp` | **Pending** | Not available in repository evidence | Same provenance claims, no completed review |

Notes: dimensions/format for the six objects are not recorded anywhere in the repository (the manifest records only byte counts for approved copies; the one dimension datapoint in evidence is the representative *approved* image measured 1200×630 in-browser on Preview). No live fetch was performed in this session for these objects — no runtime claims are made.

## Unblock path

1. A reviewer completes the visual/provenance review for each of the six assets and records **reviewer identity + review timestamp** in the image-review registry (for `a19399b0…`, additionally decide whether the `original` object or the `fallback.webp` is the intended asset and verify its source/rights).
2. Copy the reviewed objects into the isolated Preview bucket under their exact original keys (this step requires authorization; Production R2 must not be modified).
3. Only then add `id → filename` entries to `src/lib/media.ts`, extend the release-gate media test from the 37 approved paths to the new total, and rebuild.
4. Until then, candidate pages for these six articles intentionally render without a cover image and without `og:image` — matching the documented hold, not a defect.

## Approval requirements and follow-up procedure (round 2, 2027-01-01)

### Exact approval evidence required per ID

The image-review registry must record **all** of the following for an ID to be
promotable; anything less reproduces the current "provenance claims, not a
completed approval event" state:

1. Reviewer identity (the human who visually inspected the rendered asset).
2. Review timestamp.
3. Which R2 object was reviewed — for `a19399b0…` explicitly decide
   `original` vs the unreviewed `fallback.webp` (the manifest records the
   fallback exists but has no review record).
4. Visual verdict: correct subject, no offensive/wrong content, matches the
   article's editorial intent.
5. Rights/provenance verification: confirm the declared `editorial-upload` /
   credit `Hostdebitmedia` / rights `Original editorial graphic` against the
   actual asset source (was it genuinely produced in-house? any third-party
   content embedded in the graphic?).
6. Dimensions/variant check: confirm `card/` and `social/` variants exist or
   note that only the primary object exists.

Suggested registry row template (one per ID):

```
image_id:            <uuid>
page:                <published path>
object_reviewed:     editorial/<uuid>/<variant>
reviewer:            <name>
reviewed_at:         <ISO timestamp>
visual_verdict:      PASS/FAIL + notes
rights_verification: evidence/notes
fallback_decision:   (a19399b0 only) original | fallback.webp | re-upload
decision:            APPROVED | REJECTED | STILL PENDING
```

### Subsequent procedure after approval (per ID or batch)

1. Record the registry rows above (human step — cannot be automated and will
   not be simulated by an agent).
2. Copy the approved objects into the isolated Preview bucket under their exact
   original keys (`editorial/<uuid>/<file>`), matching the convention used for
   the 37 approved images; verify key + byte counts + etags against Production
   source objects. Requires authorization; Production R2 untouched.
3. Extend `src/lib/media.ts` with `"<uuid>": "<filename>.<ext>"` entries in the
   approved-editorial-media map — **only** for IDs with complete registry rows.
4. Extend `tests/release-gate.test.mjs` media-path expectations from the 37
   approved paths to the new total and update `docs/MEDIA-AND-DOWNLOADS.md` counts.
5. `npm run check && npm run build`; verify the affected article pages now emit
   cover images + og:image with the served URLs (source-level), and confirm
   `/media/editorial/<uuid>/<file>` resolves on Preview (runtime step, authorized session).
6. Update `go-live-state.json` step 4 and the deliverable report.

Until every step above completes for a given ID, that ID stays out of the
allowlist and its page intentionally renders without a cover image. No ID was
approved, allowlisted, or copied in this round.
