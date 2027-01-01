# Phase 6.3 — Réconciliation CI et préparation finale Preview

**Branche :** `feat/astro7-phase4-integration` · **SHA terminal entrant :** `5416f91154b65e498f7feef7634392232faf1774` · **SHA technique validé :** `ace2393f300403b4cbab6215e0ae475856bed399`
**Date :** 2027-01-01 · **Phase d'analyse, de propositions correctives et de tests locaux non destructifs — aucune publication, aucune modification de code/CI appliquée.**
**Matrice :** `phase6.3-ci-reconciliation-matrix.csv` (10 divergences D1–D10 + D11 assertions conservées) · **Readiness :** `phase6.3-preview-deployment-readiness.md`

---

## 1. Résumé exécutif

| Volet | Résultat |
|---|---|
| A — Dix écarts | **Classifiés 10/10** : 5 × `TEST_ASSERTION_OUTDATED`, 1 × `PRIVACY_OR_SECURITY_POLICY`, 1 × `EXPECTED_BEHAVIOR_CHANGE` (garde plus stricte), 3 × `API_CONTRACT_MISMATCH` — **0 `FUNCTIONAL_REGRESSION`, 0 `EDITORIAL_REGRESSION`** |
| B — Réconciliation CI | **Option 3 recommandée** (nouvelle suite indépendante par contrat) — diff préparé, **non appliqué**, statut `CI_RECONCILIATION: CONDITIONAL` |
| C — Option A | **Validée localement de bout en bout** : build `PUBLIC_ROBOTS="noindex, nofollow"` → 56/56 pages noindex, canonicals Production intacts, artefacts identiques — `OPTION_A_TECHNICAL_READINESS: PASS` |
| D — Preuves Cloudflare | **`CLOUDFLARE_ISOLATION: BLOCKED`** — commandes lecture seule préparées (§7), environnement autorisé requis |
| E — Version active + rollback | Référence `deb208c2` re-confirmée (distinctions run/commit/version/deployment documentées) ; plan de rollback 4 niveaux |
| F — Plan HTTP post-deploy | Checklist complète (§11), distinction 404/405/410/503, `/privacy/` = 404 documenté |

**Décision : NO-GO maintenu — `PREVIEW_DEPLOYMENT_READY: CONDITIONAL`.** La phase n'est pas déclarée entièrement prête tant que les preuves Cloudflare restent indisponibles.

## 2. Analyse des dix écarts (Volet A)

Méthode : assertions du script historique (`verify-public-functionality.mjs`, inchangé entre les runs incident) confrontées au build candidat (`dist/client` + sources SSR + middleware) et à la lignée (parent `f26b7b8`). Preuves par divergence dans le CSV.

**Faits établis :**
- Le candidat **n'a jamais eu** les chaînes D1/D2 : `grep` parent `f26b7b8` = 0 occurrence ; titre candidat == titre parent (`Software &amp; Workflows for Small Agencies | Hostdebit Media`) ; Phase 5 a prouvé candidat ≡ parent (normalisation). Les chaînes proviennent du rewording du 2026-12-31 sur l'autre branche (cause racine 6.2).
- D4 : le candidat applique l'absence de formulaire **par construction** (`{newsletterEnabled ? <form…> : …}`) — garde comportementale plus stricte que la chaîne historique.
- D7 : la notice privacy candidat cite Resend (1 occurrence) — hygiène adoptée uniquement par l'autre branche ; **décision de politique → utilisateur**.
- D8–D10 : contrat candidat = *disabled-until-enabled* (503 temporaire, fail-closed, aucun traitement) vs contrat historique = *retired* (410 permanent). **Justification contractuelle explicite 503 ≠ 410 :** RFC 9110 — 503 = indisponibilité temporaire (un chemin d'activation existe : `NEWSLETTER_ENABLED=true` + secrets + migrations), 410 = suppression permanente intentionnelle ; le code candidat implémente la première sémantique (retours 503 + messages « temporarily unavailable », gates avant toute validation/D1/email). Les deux designs sont défendables ; **le choix appartient au propriétaire du produit** — le gate doit refléter le contrat retenu, jamais l'inverse.
- D11 : toutes les protections historiques encore pertinentes **passent sur le candidat** (contact fail-closed 405/503 JSON, advertise, search/search.js, robots preview, sitemap canonical+noindex, security headers statiques+middleware, redirects 301, retirés 404, partnerships 410 JSON).

## 3. Recommandation de réconciliation CI (Volet B)

| Option | Verdict | Rationale |
|---|---|---|
| 1 — Adapter les assertions historiques | rejetée seule | Le script encode le contrat d'une autre lignée ; patcher en place mélange deux contrats et re-casse à chaque évolution éditoriale (l'incident 6.2 est exactement ce mode de défaillance) |
| 2 — Séparer les contrôles par contrat | **adoptée comme architecture** | Six domaines (contenu / disponibilité / API / sécurité / indexabilité / redirections) avec verdicts séparés |
| 3 — Nouveau contrôle indépendant | **recommandée** | `scripts/verify-preview-contracts.mjs` : domaine-par-domaine, assertions alignées sur le **contrat candidat documenté**, protections historiques reprises verbatim (D11), 503/410/405 traités par contrat explicite, assertions comportementales (formulaire absent) plutôt que chaînes seules quand possible |

**Assertions conservées à l'identique** : security headers (CSP complète, HSTS, nosniff, DENY, Referrer, Permissions, script-src sans unsafe-inline, frame-src challenges), robots.txt preview (`Disallow: /`, sans sitemap production), sitemap (XML, hôte production, destinations 200 + canonical==URL + noindex), redirects `/favicon.ico`→`/favicon.svg` et `/feed/`→`/rss.xml` (301), retirés 404 (`/admin/`, `/login/`, `/dashboard/`, `/api/auth/*`), `/api/partnerships` 410 JSON, `/api/contact` GET 405 JSON + POST 400|503 JSON, contact page fail-closed conditionnel, search.js fonctionnel, downloads toolkit content-type/taille.

**Assertions modifiées** : D1 (titre candidat), D2 (liens RSS nav/footer), D3/D5/D6 (copy candidat), D8–D10 (statuts par contrat candidat avec justification).
**Assertions ajoutées** : newsletter sans `<form` rendu ni self-link quand désactivée (comportement), noindex sur TOUTES les pages preview (méta), absence de self-link newsletter, cookies page présente.
**Assertions suspendues (décision requise)** : D7 interdit « Resend » — suspendue tant que la décision politique n'est pas prise ; jamais de relaxation silencieuse.
**Risques de régression de la proposition** : nouvelles chaînes fragiles si copy change → mitigé par assertions comportementales + commentaires de contrat dans le script ; tests de non-régression = exécution du nouveau script sur le worker Preview actuel (doit échouer sur D1/D2 etc. — preuve que la suite distingue les lignées) puis sur le candidat déployé.

### Diff proposé (NON APPLIQUÉ — requiert validation)

**Fichier ajouté : `scripts/verify-preview-contracts.mjs`** (extrait intégral ci-dessous) et **modification de `.github/workflows/deploy-preview.yml`** : remplacer l'étape `Verify public functionality and retired endpoints` par `node scripts/verify-preview-contracts.mjs` (Option B seulement ; Option A n'utilise pas ce gate).

```js
// scripts/verify-preview-contracts.mjs — PROPOSITION (Phase 6.3, non appliquée)
// Contrat Astro 7.4.14 / candidat. Préserve les protections historiques (D11).
// 503 ≠ 410 : 503 = disabled-until-enabled (contrat candidat, ratification utilisateur).
const base = process.env.PREVIEW_URL || "https://hostdebitmedia-preview.hdmd.workers.dev";
const failures = []; const checks = {content: 0, api: 0, security: 0, seo: 0};
const json = r => r.headers.get("content-type")?.includes("application/json");
async function page(path, expected, forbidden = []) { /* identique à l'historique */ }
// 1-2. Homepage + métadonnées, header/footer (contrat candidat)
await page("/", [
  "Software &amp; Workflows for Small Agencies | Hostdebit Media",   // titre exact candidat
  "THE AGENCY FIELD GUIDE",                                          // eyebrow candidat
  "RSS feed",                                                        // nav + footer (D2)
], ["Explore the newsletter"]);
// 3-4. Institutionnelles + Contact fail-closed (inchangé de l'historique)
await page("/contact/", ["mailto:contact@hostdebitmedia.com", "Editorial corrections"]);
await page("/start-here/", ["Better systems. Better client work.", "Agency Operations Toolkit"]);
await page("/about/", []); await page("/editorial-policy/", []); await page("/how-we-test/", []);
// 5. Newsletter désactivée — COMPORTEMENT (pas de copy fragile)
const newsletter = await page("/newsletter/", ["The Hostdebitmedia newsletter.", "Subscribing is optional"]);
if (/<form\b/i.test(newsletter)) failures.push({path:"/newsletter/", error:"form rendered while disabled"});
if (/href=["']\/newsletter\/["']/i.test(newsletter)) failures.push({path:"/newsletter/", error:"self-link CTA"});
// 6. Privacy + cookies (contrat candidat ; D7 suspendu — décision politique)
await page("/newsletter/privacy/", ["Information collected", "Service providers and retention", "Your choices and contact"]);
await page("/cookies/", []);
// 7-9. Sitemap/robots/canonicals/redirects — blocs historiques repris VERBATIM
// (robots preview Disallow sans sitemap production ; 66 destinations → 200 + canonical==URL + noindex ; 301 favicon/feed)
// 10. Endpoints API PAR CONTRAT CANDIDAT :
//   /api/contact            GET 405 JSON | POST 400|503 JSON        (fail-closed, inchangé)
//   /api/partnerships       GET+POST 410 JSON                        (retired, inchangé)
//   /api/newsletter/subscribe  GET 405 JSON | POST 503 JSON          (disabled — contrat candidat, cf. 503≠410)
//   /api/newsletter/confirm    GET+POST 503 text/html                (disabled — flow utilisateur)
// 11. Security headers sur / , /start-here/, /search/, /search.js, /downloads/agency-operations-toolkit-v2/ — bloc historique VERBATIM
// 12. Anti-indexation Preview : meta noindex,nofollow sur les 66 destinations sitemap + robots.txt Disallow (blocs historiques)
if (failures.length) process.exitCode = 1;
```

*(Le bloc complet reprend mot pour mot les fonctions `checkPage`, sitemap, security-headers, redirects et 404 du script historique ; seules les chaînes de contrat et les statuts API changent comme listé ci-dessus.)*

## 4. Résultat des validations locales (non destructives)

- **Simulation statique des assertions proposées** sur le build candidat : titre home exact ✔ · `THE AGENCY FIELD GUIDE` ✔ · liens `RSS feed` nav+footer ✔ · strings software/workflows/templates/search ✔ · contact mailto+Editorial corrections ✔ · advertise 2/2 ✔ · cookies ✔ · newsletter copy + garde comportementale (source) ✔ · privacy sections ✔ · statuts API par source ✔ · middleware/_headers security ✔ · redirects 301 ✔ · partnerships 410 ✔.
- **`npm test` 26/26 + `test:schema` 6/6 + `npm run check` 0/0/0** : inchangés dans cette phase (aucun code modifié).
- Aucun script CI modifié ; le diff est une proposition de rapport uniquement.

## 5. Analyse de l'Option A (Volet C)

**Chaîne technique re-vérifiée :** Node **24.19.0** (≥ plancher 22.23.4 ; CI-intended = 22.x — différence documentée) · npm **11.17.0** · `package-lock.json` committé (bb26420) · `npm ci` 406 paquets (Phase 5) · `astro check` 0/0/0 · build Astro **7.4.14** Complete · `dist/client` (56 pages, 13 downloads, _headers, sitemap, rss) + `dist/server` (`entry.mjs`, `wrangler.json` main/assets/ASSETS) · bindings D1 `NEWSLETTER_DB` / R2 `MEDIA` / ratelimits `LEAD_LIMITER`+`NEWSLETTER_LIMITER` · vars Preview (`ENVIRONMENT=preview`, `SITE_URL=…preview…`, `CONTACT_ENABLED=false`, `NEWSLETTER_ENABLED=false`).

**Test réel de la build anti-indexée (exécuté aujourd'hui, local uniquement) :** `PUBLIC_ROBOTS="noindex, nofollow" npm run build` →
- **56/56 pages** avec `meta robots = noindex, nofollow` ;
- **0 canonical hors `https://hostdebitmedia.com`** (canonicals Production intacts) ;
- `<title>` home **inchangé** ;
- `robots.txt.ts` : **0 dépendance** `PUBLIC_ROBOTS` (logique hostname workers.dev préservée — runtime) ;
- `downloads/` et `_headers` **byte-identiques** à la build précédente ;
- SSR : `SiteLayout` ligne 30 `effectiveRobots = import.meta.env.PUBLIC_ROBOTS || robots` → les pages runtime héritent aussi du noindex.
⚠️ **Risque documenté :** ne JAMAIS construire une build Production avec `PUBLIC_ROBOTS` défini (toutes les pages seraient noindex). La variable est propre à la build Preview.

**Commande de publication (préparée, NON exécutée) :**

```bash
cd /tmp/phase4-integration            # répertoire de travail = racine du repo candidat
git rev-parse HEAD                    # vérifier le SHA attendu avant tout
export PATH=/tmp/nodewheel-bin:$PATH  # Node 24.19.0 (ou environnement CI-intended ≥ 22.23.4)
npm ci && npm test && npm run check
PUBLIC_ROBOTS="noindex, nofollow" npm run build
npx wrangler versions upload --config wrangler.jsonc --dry-run   # pré-vol (optionnel, sans publication)
npx wrangler deploy --config wrangler.jsonc                      # ← LA publication (REQUIRES AUTHORIZATION)
```

Wrangler **4.177.0** (pinné) · Worker cible = `hostdebitmedia-preview` (**verrouillé par le `name` du config** — la commande sans `--name` ne peut pas cibler un autre worker). **Précautions anti-Production :** ① jamais `--name` explicite autre que preview ; ② ne jamais utiliser un autre fichier de config ; ③ `npx wrangler whoami` + `npx wrangler deployments list --config wrangler.jsonc` **avant** (compte + version stable) ; ④ la config ne déclare aucune route de domaine production (`workers_dev: true` uniquement) ; ⑤ le déploiement ne touche ni D1 ni R2 (aucune étape de migration dans le plan).

## 6. (résumé) État des validations → voir §4–§5.

## 7. Commandes Cloudflare en lecture seule (Volet D — pour l'environnement autorisé)

**Token requis (lecture seule) :** `Workers Scripts:Read`, `Workers KV Storage:Read` (n/a), **`D1:Read`**, **`Workers R2 Storage:Read`**, `Workers Tail:Read` (post-deploy). Ne pas créer/modifier de token depuis ce poste.

```bash
npx wrangler whoami                                                   # compte + permissions effectives
npx wrangler deployments list --config wrangler.jsonc                 # versions active+précédentes (V-E)
npx wrangler secret list --name hostdebitmedia-preview                # PRÉSENCE des secrets (noms+types, JAMAIS de valeurs)
npx wrangler d1 list                                                  # toutes les bases du compte → comparer preview vs production
npx wrangler d1 info hdmedia-newsletter-preview --json                # id exact, created_on, versioning
npx wrangler r2 bucket list                                           # tous les buckets → comparer
# REST équivalents (lecture) :
GET /accounts/{account_id}/workers/scripts/hostdebitmedia-preview/settings   # bindings EFFECTIVES (D1/R2/ratelimits/assets)
GET /accounts/{account_id}/workers/scripts/hostdebitmedia-preview/deployments
GET /accounts/{account_id}/workers/scripts/hostdebitmedia-preview/secrets    # présence secrets, sans valeurs
```

**Preuves à enregistrer (sans aucune valeur de secret) :** IDs exacts D1/R2 ; bindings effectives du worker Preview (comparer à `wrangler.json`) ; **d1 list / r2 bucket list complets** → vérifier qu'aucune ressource Production (nom non-`-preview`) partage un ID avec les preview ; associations ratelimits (settings) ; présence `RESEND_API_KEY` + `TURNSTILE_SECRET_KEY`. Si aucune commande ne peut s'exécuter : **BLOCKED maintenu** (état actuel du sandbox : aucun credential, réseau fermé — re-confirmé en 6.2).

## 8. État des ressources et secrets

Statique conforme (Phase 6/6.1/6.2) ; live : **BLOCKED** — même état qu'en 6.2, aucune évolution possible depuis le sandbox. Secrets Worker : `RESEND_API_KEY` UNKNOWN · `TURNSTILE_SECRET_KEY` UNKNOWN (distincts du secret Actions prouvé par exécution). La commande `wrangler secret list` (§7) ferme ce point sans exposer de valeur.

## 9. État de la version Preview

**Distinctions documentées :** **run GitHub** (53015432300 — exécution workflow) ≠ **commit Git** (`deb208c2` — SHA source) ≠ **Worker Version** (ID CF inconnu — BLOCKED) ≠ **Deployment** (actif = résultat de l'étape Deploy de ce run). Référence active : build **`deb208c2`** (Astro 5) déployée le 2026-12-31 ~18:16Z, aucun run postérieur ; contenu live Astro 5 confirmé par fetch (6.2). **ID de version : à relever via `wrangler deployments list` (§7) avant tout déploiement — non assumé.**

## 10. Plan de rollback (4 niveaux, non exécuté)

1. **Rollback Worker** : `npx wrangler rollback <VERSION_ID> --config wrangler.jsonc -m "motif"` (ou dashboard) — nouveau déploiement 100 % trafic ; fenêtre **100 versions** ; refusé si ressource liée supprimée/modifiée entre versions ou changement de cycle de vie Durable Object ; **bindings conservées**.
2. **Restauration des ressources** : les bindings ne sont pas changées par un rollback ; toute restauration de binding/config = nouveau déploiement → autorisation spécifique.
3. **Récupération des données D1** : un rollback Worker **ne restaure ni schéma ni données D1** — sans objet (aucune migration dans ce déploiement) ; toute future migration exige export préalable + autorisation séparée ; R2 : le worker n'écrit jamais → aucune récupération à prévoir.
4. **Vérification HTTP après rollback** : ré-exécuter le plan §11 contre la version restaurée + `wrangler tail` (0 exception) + comparaison avant/après.

## 11. Plan de validation HTTP post-déploiement (Volet F — exécution seulement après autorisation)

| URL | Statut attendu | Content-Type | Canonical attendu | Indexabilité | Headers clés | Critère de succès |
|---|---|---|---|---|---|---|
| `/` | 200 | text/html | `https://hostdebitmedia.com/` | noindex, nofollow | CSP complète + HSTS + DENY | 200 + titre candidat + noindex |
| `/robots.txt` | 200 | text/plain | n/a | n/a | nosniff | `Disallow: /` SANS sitemap production |
| `/sitemap.xml` | 200 | application/xml | locs → production | n/a | — | XML valide, 66 locs production |
| `/privacy/` | **404** | worker 404 | — | — | — | **404 documenté : route inexistante** (seules `/newsletter/privacy/` et `/cookies/`) |
| `/newsletter/privacy/` | 200 | text/html | production | noindex | CSP | 200 + sections candidat |
| `/cookies/` | 200 | text/html | production | noindex | CSP | 200 |
| `/contact/` | 200 | text/html | production | noindex | CSP | 200 + fail-closed (mailto OU 503-style) |
| `/newsletter/` | 200 | text/html | production | noindex | CSP | 200 + **aucun `<form`** + sans self-link |
| `/api/contact` GET | **405** | application/json | — | — | — | JSON `{error}` |
| `/api/contact` POST invalide | **400 ou 503** | application/json | — | — | — | JSON `{error}` (jamais d'envoi) |
| `/api/newsletter/subscribe` GET / POST | **405 / 503** | application/json | — | — | — | JSON fail-closed (contrat candidat) |
| `/api/newsletter/confirm` GET+POST | **503** | text/html | — | — | — | page indisponible (contrat candidat) |
| `/api/partnerships` GET+POST | **410** | application/json | — | — | — | JSON retired |
| `/software/` + 20 articles ; `/workflows/` + 23 ; `/templates/` + 5 ; `/topics/*` ; `/about/` `/advertise/` `/disclosures/` `/editorial-policy/` `/how-we-test/` `/start-here/` `/search/` | 200 | text/html | production | noindex | CSP | 200 + contenu ≡ baseline |
| `/favicon.ico`, `/feed/` | **301** → `/favicon.svg`, `/rss.xml` | — | — | — | — | Location exacte |
| `/rss.xml`, `/search.js`, `/favicon.svg`, `/downloads/agency-operations-toolkit-v2/` (+12) | 200 | xml/js/svg/xlsx | — | — | immutable pour /_astro/* | hash/octet-identiques baseline |
| `/admin/` `/login/` `/dashboard/` `/api/auth/*` | **404** | — | — | — | — | 404 strict |

Distinction stricte **404 (route absente) / 405 (méthode interdite) / 410 (retiré permanent) / 503 (désactivé temporaire)** — jamais interchangeables sans justification contractuelle. Aucune vraie soumission : les POST sont des corps de test sans email réel (`{test:true}`), sans effet (gates 503/400 avant traitement). Mesures : statut, redirection, canonical, robots, content-type, cache-control, CSP, taille, temps, horodatage — `check-release-http.mjs` + extension du plan.

## 12. Risques restants

1. CF non prouvé (isolation, secrets, version ID) — action : opérateur autorisé, commandes §7.
2. CI non exécutée sur le HEAD — action : push par le responsable (commandes 6.2 §3) ; la CI devra viser le HEAD après le commit docs 6.3.
3. Réconciliation CI non appliquée — action : validation utilisateur du diff §3, puis commit code + revalidation complète (npm ci/audit/tests/check/build).
4. D7 décision politique — action : choix (a) hygiène privacy ou (b) exception documentée.
5. `PUBLIC_ROBOTS` jamais utilisé hors build Preview — action : garde opérationnelle (runbook §5 du readiness doc).
6. Gate Option B rouge attendu tant que la réconciliation n'est pas appliquée — action : Option A recommandée d'ici là.

## 13. Décision GO/NO-GO

**NO-GO maintenu : `PREVIEW_DEPLOYMENT_READY: CONDITIONAL`.** Toutes les préparations locales sont complètes et prouvées (écarts classifiés, diff prêt, Option A validée localement, rollback documenté, plan HTTP complet) ; les conditions restantes sont **exclusivement externes** (preuves Cloudflare + CI) — la phase n'est pas déclarée entièrement prête tant que ces preuves restent indisponibles.

**`CI_RECONCILIATION: CONDITIONAL`** (analyse + diff complets ; application non autorisée dans cette phase) · **`OPTION_A_TECHNICAL_READINESS: PASS`** (validée localement de bout en bout ; les prérequis CF restent dans le gate isolation) · **`CLOUDFLARE_ISOLATION: BLOCKED`** · **`PREVIEW_DEPLOYMENT_READY: CONDITIONAL`** · **`PREVIEW_DEPLOYMENT_AUTHORIZATION: NOT GRANTED`**
