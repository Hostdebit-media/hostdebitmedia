# Phase 6 — Acceptation opérationnelle Preview (préparation, pré-deploiement)

**Branche :** `feat/astro7-phase4-integration` · **SHA contrôlé :** `ace2393f300403b4cbab6215e0ae475856bed399` (conforme au SHA annoncé)
**Parent historique :** `f26b7b8a5204d4e39ef0fe97acff8b66b768cd4f` · **Date :** 2027-01-01
**Statut : CONDITIONAL PREVIEW READY — préparation validée. Cette phase n'exécute AUCUN déploiement.**
**`PREVIEW_DEPLOYMENT_READY: NO`** (conditions pour passer à YES : §18) · **`PREVIEW DEPLOYMENT AUTHORIZATION: NOT GRANTED`**

> Les résultats Phase 5 (audit 0, tests 26/26 + 6/6, check 0/0/0, build Complete, 56 pages, JSON-LD 44/44, sitemap/RSS identiques, 43/43 snapshots, 13 downloads octets-identiques, canonicals/meta 0 diff, CSP byte-identique, CI BLOCKED) sont des **résultats antérieurs** référencés comme tels — ils ne sont pas re-présentés comme de nouvelles validations. Les re-vérifications effectuées dans cette phase sont explicitement étiquetées.

---

## 1. SHA et branche contrôlés (Étape 1)

| Contrôle | Résultat |
|---|---|
| Branche locale `feat/astro7-phase4-integration` | présente, HEAD = `ace2393f…` (== SHA annoncé), chaîne da9f801→98ceb0d→bb26420→3cd2f7b→0e2e920→f5b3fc7→ace2393 |
| État Git | propre (0 modification) |
| Rapports Phase 4 + Phase 5 + CSV | présents dans `docs/release/astro7-migration/` |
| Modifications non documentées | aucune (diff `f26b7b8..HEAD` = 13 fichiers, audités Phase 5) |
| Merge vers main | aucun |
| Déploiement antérieur non documenté | aucun run `deploy-preview` dans l'historique GitHub |
| Branche sur GitHub | **404 Branch not found** — jamais poussée |

## 2. Résultat de la CI (Étape 1) — Cas B

`gh run list` : **aucun run sur la branche candidate** (derniers runs = branche de session et `fix/newsletter-analytics-consent`, tous `success`, dont 53152982452 sur `f26b7b8a` — sans rapport avec le candidat).

**CAS B — CI toujours bloquée :** la release candidate n'est **pas entièrement validée** au sens GitHub. La preuve GitHub n'est remplacée par aucun test local. Commandes exactes à exécuter depuis un environnement autorisé :

```bash
git remote add github https://github.com/Hostdebit-media/hostdebitmedia.git
git push github feat/astro7-phase4-integration
```

CI attendue : `validate.yml` uniquement (tests + check + build, validation-only ; aucun deploy — Phase 5 W2 re-confirmé). Les contrôles préparatoires **non dépendants de la CI** ont été poursuivis ci-dessous.

## 3. État des environnements Cloudflare (Étape 2)

**Accès live :** aucun credential Cloudflare dans le sandbox (aucune variable `CLOUDFLARE_*`, pas de `~/.wrangler`), `api.cloudflare.com` injoignable (réseau restreint). Toute inspection API live est **BLOCKED** depuis ce poste ; protocole pour l'environnement autorisé : `wrangler whoami`, `wrangler deployments list`, `wrangler d1 list`, `wrangler r2 bucket list` (lecture seule). Les mesures de **contenu** live ont été réalisées via l'outil de fetch externe (H1–H4).

| Ressource | Production | Preview | État |
|---|---|---|---|
| Worker | `hostdebitmedia.com` (version/bindings exacts inconnus — API inaccessible ; code servi **plus ancien** que le candidat, voir H6/H7) | `hostdebitmedia-preview` (`workers_dev: true`), **actif**, sert actuellement une build Astro 5 | PASS (statique) / NOT_VERIFIED (live) |
| D1 | inconnu côté production | `NEWSLETTER_DB` → `hdmedia-newsletter-preview`, id `c8e9c4a0-…` **masqué**, `migrations_dir: migrations` | PASS statique / NOT_VERIFIED live |
| R2 | inconnu côté production | `MEDIA` → `hdmedia-media-preview` | PASS statique / NOT_VERIFIED live |
| Assets | n/a | `ASSETS` → `../client` (généré), `/_astro/*` immutable | PASS |
| Rate limiting | n/a | `LEAD_LIMITER` + `NEWSLETTER_LIMITER` (5 req / 60 s, nsid `86743053`/`86743054`) | PASS statique |
| Secrets | n/a | requis : `RESEND_API_KEY`, `TURNSTILE_SECRET_KEY` (présence à confirmer — **valeurs jamais affichées**) ; `TURNSTILE_SITE_KEY` = clé publique dans les vars | PASS / présence à confirmer |
| Routes/domaines | production : domaine dédié | preview : `https://hostdebitmedia-preview.hdmd.workers.dev` uniquement | PASS |

**Critère d'arrêt appliqué :** le partage réel Preview↔Production de D1/R2 ne peut être confirmé sans API → **tout test d'écriture est interdit par construction** (de toute façon, le worker n'a aucune écriture D1 active ni écriture R2 — §6/§7). Le déploiement lui-même ne modifie ni base ni bucket.

## 4. Configuration Worker (Étape 3) — source vs générée vs attendue

| Élément | Source `wrangler.jsonc` | Généré `dist/server/wrangler.json` | Preview attendue à l'upload |
|---|---|---|---|
| name | `hostdebitmedia-preview` | identique | identique |
| main | absent (modèle adapter 14) | `entry.mjs` | `entry.mjs` |
| assets | absents | `{binding: ASSETS, directory: ../client}` | identique |
| compatibility | `2026-12-29` + `nodejs_compat` | identique | identique |
| D1 / R2 / ratelimits | déclarés (§3) | **identiques, aucune binding ajoutée** | identiques |
| vars | `CONTACT_ENABLED=false`, `NEWSLETTER_ENABLED=false`, `ENVIRONMENT=preview`, `SITE_URL=preview`, `TURNSTILE_SITE_KEY` (public), emails | identiques | identiques |

Adapter vérifié (re-vérification statique) : `imageService: "passthrough"` ✔ · `session: false` ✔ (aucune binding SESSION) · `namespace_id` en chaînes ✔. **Aucun secret ni identifiant sensible dans les artefacts** (§9), **0 sourcemap** distribué.

## 5. Analyse des bindings

D1 `NEWSLETTER_DB` : utilisée **exclusivement** par `api/newsletter/*`, toutes les routes derrière `env.NEWSLETTER_ENABLED !== "true"` → **503 avant toute requête SQL** tant que désactivée. R2 `MEDIA` : lecture seule (GET `/media/[...path]`). Rate limiters : bindés aux endpoints (inactifs si flux désactivés). ASSETS : service statique. **Aucune binding ajoutée par la migration** (Phase 5 B2, re-vérifié).

## 6. Analyse D1 (Étape 5)

| Migration | Contenu | Ordre | Réversibilité | Conséquences données |
|---|---|---|---|---|
| `0001_newsletter_core.sql` | `CREATE TABLE IF NOT EXISTS` ×3 (`newsletter_pending`, `newsletter_subscribers`, `newsletter_outbox`) + 5 index | 1 | idempotent, forward-only ; pas de destructive | aucune sur données existantes (IF NOT EXISTS) |
| `0002_newsletter_unsubscribe_token.sql` | `ALTER TABLE newsletter_pending ADD COLUMN unsubscribe_token_hash TEXT` + `UNIQUE INDEX` | 2 | **additif, NON réversible** en SQL D1 (pas de down-migration) | aucune suppression ; échouerait hors tracking (d1_migrations) |

- **Appliquées vs en attente :** `wrangler d1 migrations list hdmedia-newsletter-preview` — **BLOCKED** (accès API). Sans impact sur le déploiement : **aucune migration n'est indispensable** — le code n'accède jamais à D1 tant que `NEWSLETTER_ENABLED=false` (503 immédiat). Le schéma (0001+0002) correspond aux requêtes du code, sans effet tant que désactivé.
- `wrangler d1 migrations apply` : **NON exécuté, interdit** — REQUIRES_AUTHORIZATION (avec sauvegarde export préalable si activation future des flux, Phase 7+).
- Le workflow de déploiement ne contient **aucune étape D1** (vérifié) → un déploiement ne modifie jamais le schéma.

## 7. Analyse R2 (Étape 6)

- **0 écriture** dans le code (`grep .put(|.upload(` → 0) : le worker ne fait que des **GET** (`/media/[...path]`, `/downloads/[slug]`) → aucune modification de bucket possible, même partagé.
- Références cohérentes : matrice de **29 slugs** avec content-type + taille attendus dans `scripts/verify-preview-downloads.mjs` (dont toolkit XLSX `31266 B`, `application/vnd.openxmlformats…`) ; 13 fichiers statiques `dist/client/downloads` (octets identiques à la baseline — résultat antérieur Phase 5).
- **XLSX toolkit :** source intacte, aucune copie R2, métadonnées non modifiées, contrôle d'ouverture métier toujours en attente.
- Opérations de lecture Preview identifiées : GET images d'articles (`/media/<uuid>/article/*.webp`, confirmées par le sitemap live) + GET des 29 slugs. Inspection live des objets : BLOCKED (API) → mesurée **post-déploiement** par HTTP GET uniquement.

## 8. Build et artefacts (re-vérifications de présence sur l'arbre `ace2393f…`)

`dist/client` : 56 pages HTML + 13 downloads + `_headers` + `sitemap.xml` + `rss.xml` + `favicon.svg` + `search.js` — présents. `dist/server` : `entry.mjs` + chunks + `virtual_astro_middleware.mjs` + `wrangler.json` (§4). Manifest worker : 34 routes, 21/21 routes clés présentes (résultat antérieur Phase 5, re-confirmé par présence des artefacts). Aucun rebuild effectué dans cette phase (aucun code changé depuis la build Phase 5).

## 9. Plan de déploiement Preview (Étape 4) — commandes préparées, NON exécutées

**Option A — déploiement wrangler local (recommandée : déploie le SHA exact, traçabilité maximale) :**

| # | Commande | Objectif | Environnement | Impact | Ressources | Réversible | Risque | Autorisation |
|---|---|---|---|---|---|---|---|---|
| 0 | `wrangler whoami` | vérifier le compte cible | local+CF | lecture | — | — | nul | requise (accès CF) |
| 0 | `git clone … && git checkout feat/astro7-phase4-integration && git rev-parse HEAD` | obtenir le SHA validé | local | lecture | — | — | nul | non |
| 1 | `npm ci` | install reproductible (406 pkgs) | local | aucun | — | — | nul | non |
| 2 | `npm test && npm run check` | re-contrôle | local | aucun | — | — | nul | non |
| 3 | `PUBLIC_ROBOTS="noindex, nofollow" npm run build` | **build preview NON INDEXABLE** | local | crée dist/ | — | — | nul | non |
| 4 | `npx wrangler deployments list --config wrangler.jsonc` | **enregistrer la version stable actuelle (rollback target)** | CF | lecture | worker preview | — | nul | requise (accès CF) |
| 5 | **`npx wrangler deploy --config wrangler.jsonc`** | **PUBLIER le Worker Preview** | CF | publie `hostdebitmedia-preview` | worker + ASSETS ; D1/R2/lim : déclarés mais inutilisés (flux désactivés) | **oui** (`wrangler rollback`) | faible : remplace la build Astro 5 actuelle du Preview | **OUI — explicite, distincte** |

**Option B — `gh workflow run deploy-preview.yml --ref feat/astro7-phase4-integration`** (après push de la branche, lui-même externe) : utilise le secret repo `CLOUDFLARE_API_TOKEN`, exécute check → build (**`PUBLIC_ROBOTS=noindex` déjà dans le workflow**) → `wrangler deploy` → `verify-preview-downloads/content` → `verify-public-functionality` → `audit-content-body-parity`, avec logs d'audit automatiques. Déploie le HEAD de la branche poussée.

**Option C — rejetée :** ajouter la branche candidate aux triggers `push` de `deploy-preview.yml` = modification de code → nouveau SHA → re-validations → inutile (B existe).

**Comportement en cas d'échec :** Option A — `wrangler deploy` aborte avant publication si l'upload est invalide ; Option B — étapes skippées si check/build échoue. **Rollback : §15.**

### GATE

**`PREVIEW_DEPLOYMENT_READY: NO`** — conditions pour passer à **YES** :
1. CI GitHub verte sur le SHA terminal (ou dérogation explicite de l'utilisateur au blocage CI) ;
2. inspection live confirmée depuis un environnement autorisé (`wrangler whoami`, `deployments list`, `d1 list`, `r2 bucket list`) — notamment que `hdmedia-newsletter-preview` et `hdmedia-media-preview` ne sont **pas** partagés avec Production ;
3. secrets worker `RESEND_API_KEY` / `TURNSTILE_SECRET_KEY` présents (sans les afficher) ;
4. version stable Preview enregistrée (rollback target).

Toute opération de publication reste arrêtée. `PREVIEW DEPLOYMENT AUTHORIZATION: NOT GRANTED`.

## 10. Baseline HTTP pré-déploiement (Étape 7)

Mesurées **live** (fetch externe, horodaté 2027-01-01) — au niveau contenu ; les headers/timing restent à mesurer via le protocole prêt :

| URL | Résultat mesuré |
|---|---|
| `https://hostdebitmedia.com/robots.txt` | `User-agent: * / Disallow: /admin/ / Disallow: /api/ / Sitemap: https://hostdebitmedia.com/sitemap.xml` |
| `https://hostdebitmedia.com/sitemap.xml` | **64 URLs de pages** (16 core + 20 software + 23 workflows + 5 templates) **+ URLs média/images imbriquées** ; sans `/cookies/`, sans `/topics/` |
| `https://hostdebitmedia-preview.hdmd.workers.dev/robots.txt` | `User-agent: * / Disallow: /` (logique du candidat déjà active) |
| `https://hostdebitmedia-preview.hdmd.workers.dev/` | worker **actif**, titre `"Software, workflows and templates for small digital agencies | Hostdebit Media"`, structure Astro 5 (22 workflows / 19 software / 2 resources) → **état stable de référence (rollback target)** |

**Écarts Production↔candidat, expliqués (pré-existants au code parent, PAS des régressions migration) :**
- `robots.txt` : production sert `Disallow: /admin/ + /api/` (code pré-Arena) ; le candidat sert `Allow: / + Sitemap` côté production et `Disallow: /` côté preview (blob `robots.txt.ts` identique entre parent et candidat).
- `sitemap.xml` : candidat **66 locs** — ajoute `/cookies/` + `/topics/` (pages SSR ajoutées dans les phases antérieures), **sans** images ; production **64 + images média** (build antérieure). Candidat == baseline Astro 5 byte-identique (Phase 5) → écart = âge du code de production. Implication future (hors Preview) : si le candidat est promu en production, robots.txt et sitemap changeront — à documenter au GO production.
- Note : `/how-we-evaluate/` cité dans le prompt n'existe pas dans le sitemap réel — la vraie route est `/how-we-test/` (aucune URL inventée).
- Compteur homepage « 19 guides » vs 20 cartes `/software/` : incohérence éditoriale **pré-existante des deux côtés** (constaté live + builds), hors périmètre migration.

**Protocole headers/timing prêt (à exécuter avant/après deploy, environnement autorisé) :** `node scripts/check-release-http.mjs --production https://hostdebitmedia.com --preview https://hostdebitmedia-preview.hdmd.workers.dev --output <dir>` (probe read-only existante : candidats production + `/search/` + `/rss.xml` + robots preview ; sans crawl d'auth ni soumission) + boucle curl sur les 66 URLs d'inventaire enregistrant : statut, chaîne de redirection, canonical, robots, content-type, cache-control, CSP, taille, temps, horodatage. Inventaire construit **à partir du sitemap réel** (66 locs candidat ; jamais d'URL inventée). **Un HTTP 200 ne sera pas traité comme une preuve de bon fonctionnement éditorial** (comparaison de contenu vs baseline au §12 du protocole post-deploy).

## 11. Tests fonctionnels Preview prévus (Étape 8) — non destructifs, post-déploiement

| Scénario | Protocole | Interdits |
|---|---|---|
| Navigation | inventaire 66 URLs + archives/categories/articles/pagination/footer/institutionnelles ; liens internes vs baseline (96 liens — résultat antérieur) | aucune écriture |
| Recherche | `/search/` (noindex, follow) : requête valide, vide, sans résultat, entrée malformée (`search.js` client-side, identique baseline) ; pas de charge | pas de charge importante |
| Téléchargements | `node scripts/verify-preview-downloads.mjs` (29 slugs : statut, content-type, content-length, hash quand possible) ; redirections comparées | **aucune écriture R2** |
| Contact | vérifier affichage + état désactivé + message utilisateur ; endpoint attendu **503** (`CONTACT_ENABLED=false`) — vérifié statiquement dans le code | **aucune soumission réelle** |
| Newsletter | état désactivé + absence de subscriber + absence d'envoi Resend + absence de modif D1 (503 sur subscribe/confirm/unsubscribe) — vérifié statiquement | **aucune inscription réelle** |
| Analytics | GTM `GTM-PJK2B9VZ` + GA4 `G-W9MDZ524B3` chargés **uniquement après consentement** (vérifié dans le bundle : `hdm_analytics_consent_granted/denied`, localStorage `hdm-consent` v1, retrait via settings) ; vérifier banner + retrait + absence de déclenchement prématuré | aucune donnée personnelle réelle |

## 12. Sécurité et headers (Étape 9)

- **CSP** : byte-identique à la baseline (résultat antérieur ; `_headers` statique re-vérifié) : `default-src 'self'`, `script-src 'self' challenges.cloudflare.com googletagmanager.com`, `frame-src challenges`, `upgrade-insecure-requests` ; + HSTS, `X-Content-Type-Options`, `X-Frame-Options: DENY`, `Referrer-Policy`, `Permissions-Policy`, `/_astro/*` immutable.
- **Indexabilité Preview (triple protection — robots.txt seul jugé insuffisant)** : ① `PUBLIC_ROBOTS="noindex, nofollow"` à la build → meta robots sur toutes les pages (Option A : à exporter manuellement ; Option B : déjà dans le workflow) ; ② `robots.txt` runtime → `Disallow: /` sur `*.workers.dev` (confirmé live sur le worker actuel) ; ③ garde runtime `templates/[slug]` → `noindex, nofollow` sur hostname workers.dev.
- **Canonicals** : construits depuis `Astro.site = https://hostdebitmedia.com` (statique) → les pages Preview canonicalisent vers le domaine Production ; aucun remplacement des canonicals production dans le code livré ; sitemap/RSS statiques listent les URLs production (comportement attendu, documenté).
- **Exposition** : 0 sourcemap ; 0 secret littéral (seulement des contrôles `Boolean(env.…)` dans les chunks — qualifiés) ; `wrangler.json` généré sans secret.
- **CORS** : aucun header explicite (same-origin par défaut) — mesure live post-deploy.
- **`X-Robots-Tag`** : absent du `_headers` — mesurable uniquement live ; son ajout = modification de code (nouveau SHA + revalidations) → **REQUIRES_AUTHORIZATION**, recommandé mais non implémenté.
- **Aucune politique de sécurité ne sera affaiblie pour faire réussir un test.**

## 13. SEO et parité Preview / Production (Étape 10)

| Élément | Référence Production (live) | Preview attendu (candidat) |
|---|---|---|
| Pages | 64 au sitemap live (code ancien) | 56 pages buildées + routes SSR ; sitemap candidat 66 (= baseline Phase 5) |
| Titres / Meta descriptions / JSON-LD / Liens / Images | baseline Astro 5 | parité prouvée Phase 5 (résultats antérieurs) ; re-mesure live post-deploy |
| Canonicals | domaine production | **politique Preview contrôlée** : canonicals → domaine production (jamais remplacés dans le code livré) |
| Sitemap | 64 + images (ancien) | 66 locs candidat, URLs production |
| RSS | baseline | byte-identique baseline |
| Robots | `Disallow: /admin/ /api/` (ancien) | **`Disallow: /` + meta noindex global + garde runtime → non indexable** |
| Téléchargements | baseline | 13 statiques octets-identiques + 16 via R2 (lecture) |

## 14. Performance et observabilité (Étape 11)

Seuils **proposés** (aucun seuil mesuré inventé) :
- **Techniques obligatoires** : HTTP 200 sur l'inventaire 66 URLs ; 0 5xx ; **TTFB p50 < 800 ms / p95 < 2000 ms** (edge workers.dev, cold start inclus) ; **0 exception SSR** dans `wrangler tail` pendant la fenêtre de test ; assets `/_astro/*` en 200 avec `Cache-Control` immutable.
- **Comparaison Production** : tailles HTML ≈ candidat (`index.html` 28.6 KB, `/software/` 32.3 KB, `/workflows/` 32.8 KB) ± 20 % ; headers identiques au `_headers` statique.
- **Indicatifs** : cache hit sur `/_astro/*` (si observable), temps de rendu SSR stables entre 2 mesures.
- Observabilité disponible : `wrangler tail` (logs/exceptions — accès requiert l'environnement autorisé), scripts `verify-*` existants, `check-release-http.mjs`. **Aucun test de charge/stress** sur ressources potentiellement partagées.

## 15. Conditions de rollback (Étape 12/16)

**Déclencheurs (immédiats)** : worker Preview indisponible · 5xx persistants · échec SSR · pages critiques inaccessibles · assets manquants · bindings indisponibles · corruption/incompatibilité schéma D1 · régression critique des téléchargements · fuite de données/secrets · dégradation CSP/sécurité · régression SEO critique · déclenchement inattendu Contact/Newsletter/email · accès involontaire à des ressources Production. Détection : codes HTTP (inventaire), `wrangler tail`, scripts `verify-*`.

**Stratégie** : avant deploy → `wrangler deployments list` (enregistrer l'ID de la version stable actuelle = worker Preview Astro 5 confirmé live §10). Restauration : **`npx wrangler rollback --config wrangler.jsonc`** (republish → REQUIRES_AUTHORIZATION) **ou** re-déploiement du checkout précédent (build Astro 5 du worker actuel). Jamais automatique. Après restauration (§16.4) : worker stable, routes critiques 200, assets OK, 0 exception SSR, bindings opérationnels, **aucune modification Production**.

**Caveat D1 (§16.3)** : un rollback du code ne restaure pas D1 — sans objet ici (**aucune migration dans ce déploiement**, §6) ; si migration future : sauvegarde export + compatibilité descendante + autorisation séparée. Jamais supposer une migration SQL réversible.

## 16. Risques résiduels

1. **CI BLOCKED** : candidat non validé GitHub — condition 1 du gate.
2. **Partage D1/R2 non confirmable depuis le sandbox** : noms dédiés `*-preview` mais ids à confirmer — condition 2 ; mitigation structurelle : 0 écriture D1 active, 0 écriture R2.
3. **Production sur code plus ancien** : écarts robots/sitemap documentés (H6/H7) — à porter au dossier de GO production, hors périmètre Preview.
4. **`X-Robots-Tag` absent** : protection Preview reposant sur meta robots + robots.txt + garde runtime (suffisante) ; durcissement optionnel = changement de code.
5. **Headers/timing non mesurables depuis le sandbox** : protocole prêt (§10).
6. **Le déploiement remplace la build Astro 5 actuelle du Preview** : rollback préparé (§15) ; la version stable sera enregistrée avant toute publication.

## 17. Actions nécessitant une autorisation

1. Push de la branche vers GitHub (CI) — environnement autorisé.
2. Toute commande `wrangler` contre le compte Cloudflare (`whoami`, `deployments list`, `d1 migrations list`, `r2 bucket list`, `tail`) — lecture seule mais accès compte requis.
3. **`npx wrangler deploy --config wrangler.jsonc`** ou `gh workflow run deploy-preview.yml --ref feat/astro7-phase4-integration` — **le déploiement Preview lui-même**.
4. Tout `wrangler rollback` éventuel.
5. Tout `wrangler d1 migrations apply` (aucun prévu) ; toute modification `_headers`/`X-Robots-Tag` (changement de code).

## 18. Verdict de préparation

**CONDITIONAL PREVIEW READY.** Candidat sans ambiguïté ✔ · configuration Preview comprise ✔ (statique + contenu live ; état API live en attente) · aucun risque de modification Production ✔ (worker dédié, 0 écriture D1 active, 0 écriture R2) · bindings identifiées ✔ · migrations D1 analysées (aucune indispensable) ✔ · risques R2 maîtrisés ✔ · workflow de déploiement compris (2 options, C rejetée) ✔ · plan de rollback documenté ✔ · contrôles post-déploiement préparés ✔ · indexabilité Preview maîtrisée (triple protection) ✔.

**Blocages restants (impact)** : CI GitHub (le candidat n'est pas validé GitHub — preuve externe manquante) ; inspection API Cloudflare (état live non confirmé — conditions 2–3 du gate) ; headers/timing (mesure différée). **Aucun** de ces blocages n'est un risque de toucher Production, une binding inconnue, une migration non comprise ou une absence de stratégie de rollback → ce n'est pas un NOT READY.

**`PREVIEW_DEPLOYMENT_READY: NO`** — passe à YES dès que les 4 conditions du §9 sont réunies. **`PREVIEW DEPLOYMENT AUTHORIZATION: NOT GRANTED`.** La décision de déploiement Preview reste entièrement réservée à l'utilisateur.

---

*Livrable associé : `phase6-preview-checklist.csv` (70 contrôles : PASS / BLOCKED / NOT_VERIFIED / NOT_RUN / REQUIRES_AUTHORIZATION).*
