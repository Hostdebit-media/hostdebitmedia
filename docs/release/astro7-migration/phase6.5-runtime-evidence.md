# Phase 6.5 — Preuves d'exécution (runtime evidence)

**Branche :** `feat/astro7-phase4-integration` · **SHA final testé :** `951d1874aa9132a6ba6c8e34ee48a2fd98dcb873` · **Date :** 2027-01-01
**Méthode :** worker local `wrangler dev` (workerd 1.20261217.1, wrangler 4.177.0, bindings D1/R2/ratelimit **locaux vides**, flags `CONTACT_ENABLED=false` / `NEWSLETTER_ENABLED=false`, aucun secret, aucun credential Cloudflare, **aucun déploiement distant**).

---

## 1. Batterie de validation sur le SHA final

| # | Contrôle | Résultat |
|---|---|---|
| 1 | `npm ci` | 387 paquets, exit 0 |
| 2 | `npm audit` | **0 vulnérabilité** |
| 3 | `npm test` | **26/26 pass, 0 fail, 0 skipped** |
| 4 | `npm run test:schema` | **6/6 pass, 0 fail** |
| 5 | `npm run check` | **0 erreur / 0 warning / 0 hint** (58 fichiers) |
| 6 | `npm run build` (production) | **Complete!** — 56 pages + dist/server |
| 7 | Suite `verify-preview-contracts.mjs` (mode `ci-local`, worker local) | **exit 0 — failures: 0** (2 exécutions : build brute et build anti-indexée) |
| 8 | Runtime `wrangler dev` (anti-indexé) | **10/10 routes au contrat, 0×500** |

## 2. Les dix routes — avant vs après correctif

| Route | Contrat | Avant (5e181ce) | Après (951d187) |
|---|---|---|---|
| GET `/contact/` | 200 fail-closed | **500** | **200** (text/html ; « Contact form temporarily unavailable » + mailto) |
| GET `/newsletter/` | 200 sans form | **500** | **200** (text/html ; **0 `<form` rendu**) |
| POST `/api/contact` | 400/503 JSON | **500** | **503** (application/json, corps erreur structurée) |
| POST `/api/newsletter/subscribe` | 503 JSON | **500** | **503** (application/json) |
| GET `/api/newsletter/confirm` | 503 HTML | **500** | **503** (text/html; charset=utf-8) |
| POST `/api/newsletter/confirm` | 503 HTML | **500** | **503** |
| GET `/api/newsletter/unsubscribe` | 503 HTML | **500** | **503** (text/html; charset=utf-8) |
| POST `/api/newsletter/unsubscribe` | 503 HTML | **500** | **503** |
| GET `/downloads/[slug]` | 200/404/503 selon R2 | **500** | **404** (objet absent en **R2 local vide** ; 503 si binding absente ; 200 avec R2 réel peuplé) |
| GET `/media/...` (clé approuvée/non) | 200/404 | **500** | **404** (clé non approuvée → 404, vérifié ; 200 attendu avec R2 réel) |

Cause avant : `Astro.locals.runtime.env` supprimé (Astro v6/v7). Après : `import { env } from "cloudflare:workers"` (6 fichiers) + `src/cloudflare-env.d.ts`.

## 3. Endpoints par contrat ratifié (D8–D10) — mesurés

| Endpoint | Méthode | Statut | Content-Type |
|---|---|---|---|
| `/api/contact` | GET | **405** | application/json |
| `/api/contact` | POST invalide | **503** | application/json |
| `/api/partnerships` | GET / POST | **410** / **410** | application/json |
| `/api/newsletter/subscribe` | GET / POST | **405** / **503** | application/json |
| `/api/newsletter/confirm` | GET / POST | **503** / **503** | text/html; charset=utf-8 |
| `/api/newsletter/unsubscribe` | GET / POST | **503** / **503** | text/html; charset=utf-8 |

Aucun abonnement, aucun email, aucune écriture D1/R2 : tous les POST utilisent le corps de test `{"test":true}` et sont rejetés par les gates fail-closed **avant** toute validation/traitement. GET subscribe reste 405 (méthode non autorisée) — la désactivation ne peut pas être contournée par la méthode.

## 4. D7 — privacy rendue (mesuré au runtime)

`/newsletter/privacy/` (200) contient désormais : « **Resend is the provider planned to deliver confirmation and unsubscribe emails when the newsletter is enabled. The newsletter is currently disabled, so no newsletter data is shared with Resend at this time.** » — cohérent avec le code (`sendResend()` uniquement si `NEWSLETTER_ENABLED==="true"`, flags à `false`) et la config.

## 5. Anti-indexation et canonicals (mesurés au runtime, build `PUBLIC_ROBOTS="noindex, nofollow"`)

- Statique : **56/56 pages** avec `meta robots="noindex, nofollow"`.
- SSR (worker) : `/contact/` et `/newsletter/` → `meta robots="noindex, nofollow"` ✓.
- Canonical SSR : `rel="canonical" href="https://hostdebitmedia.com/contact/"` → **domaine Production** ✓ (aucun canonical preview).
- robots.txt : variante **hostname-scoped** vérifiée par la suite — workers.dev → `Disallow: /` ; hôte non-workers.dev → `Allow: /` + `Sitemap: https://hostdebitmedia.com/sitemap.xml` (deux contrats distincts, tous deux PASS).

## 6. Suite contractuelle — journaux

- Exécution 1 (build brute, mode ci-local) : `{"contractSuiteComplete":true,"mode":"ci-local","failures":0,"details":[]}` — exit 0.
- Exécution 2 (build anti-indexée, mode ci-local) : idem — exit 0.
- Assertions incluses : 12 domaines (homepage/métadonnées, institutionnelles, contact fail-closed, newsletter comportementale, privacy D7 conditionnée, cookies, sitemap/RSS/canonicals/destinations, robots hostname-scoped, redirects 301, retirés 404, endpoints par contrat, security headers verbatim — nosniff/DENY/Referrer/Permissions/CSP complète/script-src sans unsafe-inline/frame-src challenges ; HSTS conditionné au https en mode local).

## 7. Sécurité du build

- 0 sourcemap (`*.map` : 0) ; 0 secret littéral (`re_…`/`TURNSTILE_SECRET` : 0 occurrence dans `dist/`).
- `wrangler.json` généré : bindings D1/R2/ratelimits inchangées, vars inchangées, `ENVIRONMENT=preview`.
- `CONTACT_ENABLED=false` / `NEWSLETTER_ENABLED=false` : source et artefact.

## 8. Journal wrangler dev (extrait final, build anti-indexée)

Toutes les requêtes de la suite et des preuves ont été servies sans aucune erreur worker : 404 retirés ✓, 301 redirects ✓, 405/503/410 ✓, pages SSR/statiques 200 ✓, downloads 404 (R2 local vide) ✓ — **0 exception SSR, 0 erreur de binding** (aucune erreur `Astro.locals.runtime.env` résiduelle).
