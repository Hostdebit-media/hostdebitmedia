# Phase 6.2 — Levée des conditions externes et validation finale Preview

**Branche :** `feat/astro7-phase4-integration` · **SHA terminal déclaré :** `3183f8c09e020edd22d94233ea1049d6f3d17faa` · **SHA technique validé :** `ace2393f300403b4cbab6215e0ae475856bed399`
**Date :** 2027-01-01 · **Aucune publication Preview/Production exécutée.**
**Verdict : `PREVIEW_DEPLOYMENT_READY: CONDITIONAL` · `PREVIEW DEPLOYMENT AUTHORIZATION: NOT GRANTED`**

---

## 1. Résumé exécutif

| Condition | Résultat |
|---|---|
| 1. Push GitHub + CI sur le HEAD exact | **BLOCKED** — restriction plateforme ; commandes exactes fournies ; rien simulé |
| 2. Incident historique `verify-public-functionality` | **KNOWN_RISK** — **cause racine identifiée par diff statique** (rewording du titre d'accueil supprimant la chaîne assertée) ; le même script échouerait sur Astro 7 pour 10 écarts documentés (divergences éditoriales/API entre lignées, pas des régressions) |
| 3. Isolation Cloudflare + secrets Worker | **BLOCKED / UNKNOWN** — aucun accès API depuis le sandbox |
| 4. Version Preview active exacte | **BLOCKED** pour l'ID — référence run-level **corrigée** (voir §8) ; procédure de rollback documentaire complète |
| Sécurité transversale | **PASS** — aucun blocage critique |

Le résultat majeur de cette phase est l'**élucidation de l'incident historique sans les logs** (indisponibles, confirmés deux fois) : la comparaison statique `cae99371 → 084c8d68` isole une seule modification pertinente, déterministe, et cohérente avec les deux échecs consécutifs.

## 2. SHA exact examiné

HEAD local = `3183f8c09e020edd22d94233ea1049d6f3d17faa` sur `feat/astro7-phase4-integration`, arbre propre ; `ace2393f..HEAD` = 2 fichiers `docs/` uniquement (`git diff --name-only ace2393f..HEAD -- . ':!docs'` → vide). **Le commit des livrables 6.2 étend la chaîne (docs uniquement, code-neutre)** — la condition CI « HEAD exact » s'applique au `git rev-parse HEAD` courant après ce commit.

## 3. Condition 1 — GitHub et CI : BLOCKED

- `gh api repos/Hostdebit-media/hostdebitmedia/branches/feat/astro7-phase4-integration` → **404 Branch not found** (re-confirmé) ; 0 run CI sur `3183f8c…`.
- **Push non exécuté — problème identifié :** la plateforme n'autorise que les pushes de la branche de session ; de plus, `origin` du clone `/tmp/phase4-integration` pointe vers le repo de session **local** (`/home/user/hostdebitmedia`) — un `git push origin feat/astro7-phase4-integration` y créerait une branche (interdit). Aucun contournement, aucune simulation.
- **Commandes exactes pour le responsable du dépôt** (depuis un environnement autorisé, sans `--force`) :

```bash
git remote add github https://github.com/Hostdebit-media/hostdebitmedia.git
git push github feat/astro7-phase4-integration     # ou git push origin … depuis un clone GitHub
```

- CI attendue sur le HEAD exact : `validate.yml` uniquement — npm install, `npm test`, `npm run check`, `npm run build` (aucun audit step dédié dans le workflow : `npm audit` reste une preuve locale Phase 5 ; le workflow n'ignore aucun test). Un succès sur un SHA parent ne suffit pas — aucun n'existe de toute façon.
- Aucun workflow modifié pour faciliter l'exécution.

## 4. Condition 2 — Analyse de l'incident `verify-public-functionality` (run 53015432300)

**Contexte établi :** workflow `deploy-preview.yml` · branche `feat/astro-content-collections` (Astro 5) · SHA `deb208c2` · 2026-12-31T18:16:51Z · job `deploy-preview` : **étapes 1–10 success** (dont Deploy), **étape 11 « Verify public functionality and retired endpoints » failure**. Run précédent `53010771781` (`084c8d68`, 17:44) a échoué à la **même** étape ; dernier succès complet `53008113813` (`cae99371`, 17:25). **Logs définitivement indisponibles** (`gh run view --log` et `gh api …/logs` → EOF results-receiver, deux essais) — indiqué explicitement, aucune information inventée.

**Cause racine identifiée par diff statique (déterministe) :**

1. Le script `verify-public-functionality.mjs` est **inchangé** entre `cae99371` et `deb208c2` (vérifié : diff vide ; copie `deb208c2` ≠ copie candidate, mais identique à elle-même sur la fenêtre).
2. Fichiers modifiés `cae99371..084c8d68` : header/footer/layout/index (UI) + docs/scripts de probe. Les diffs header/footer ne touchent **aucune** chaîne assertée (brand/eyebrow uniquement).
3. **`src/pages/index.astro` ligne 26 :** `title="Hostdebit Media — The Agency Field Guide"` → `title="Software, workflows and templates for small digital agencies | Hostdebit Media"`.
4. Le script asserte `checkPage("/", ["Hostdebit Media — The Agency Field Guide", "Follow the RSS feed"], …)` — la **première chaîne attendue a disparu du HTML servi** après le rewording → `exit 1` déterministe. Cohérent : succès à 17:25 (chaîne présente), échecs à 17:44 et 18:16 (chaîne absente).

**Classification de l'échec historique : contenu réel défaillant (régression éditoriale attrapée par le gate)** — pas un problème réseau, pas un statut inattendu d'API, pas une configuration, pas un timing, pas un défaut du test. Le gate a fonctionné comme conçu.

## 5. Le même contrôle sur Astro 7 — simulation statique complète (10 écarts)

Le script encode le modèle éditorial/API de la branche `astro-content-collections`. Simulation de chaque assertion contre le build candidat (`dist/client` + sources SSR + middleware) :

| Assertion du script | Candidat Astro 7 | Verdict |
|---|---|---|
| `/` contient `Hostdebit Media — The Agency Field Guide` | titre candidat = `Software, workflows and templates for small digital agencies \| Hostdebit Media` (jamais eu le tagline) | **FAIL** |
| `/` contient `Follow the RSS feed` | absent (0 occurrence) | **FAIL** |
| `/contact/`, `/start-here/`, `/software/`, `/workflows/`, `/templates/`, `/search/`, `search.js` | toutes chaînes attendues présentes ; contact fail-closed conditionnel ; search.js hash-identique | PASS |
| `/newsletter/` contient `Subscriptions are not open` + `No subscription form is active` | copy différente (`The Hostdebitmedia newsletter.` / `Subscribing is optional…`) | **FAIL** ×2 |
| `/newsletter/` sans `<form` ni self-link | formulaire **conditionnel** (`newsletterEnabled=false` → non rendu) ; header masque le lien sur la page ; footer sans lien | PASS |
| `/newsletter/privacy/` contient 2 chaînes attendues | 0/2 présentes | **FAIL** ×2 |
| `/newsletter/privacy/` interdit `Resend` | **présent** (1) | **FAIL** |
| `/advertise/` | 2/2 présentes | PASS |
| robots.txt Preview | `Disallow: /` sans sitemap production (runtime workers.dev) | PASS |
| Sitemap : XML, hôte canonical production, 66 destinations → 200 + canonical==URL + noindex | conforme (canonicals → production ; `PUBLIC_ROBOTS` à la build) | PASS |
| Security headers sur `/`, `/start-here/`, `/search/`, `/search.js`, `/downloads/…toolkit…/` | statique `_headers` + **middleware** (CSP complète vérifiée : `default-src 'self'`, `object-src 'none'`, `frame-ancestors 'none'`, `script-src 'self'…` sans unsafe-inline, `frame-src challenges`, HSTS) | PASS |
| Redirects `/favicon.ico`→`/favicon.svg`, `/feed/`→`/rss.xml` (301) | 301 dans le code | PASS |
| Retirés 404 (`/admin/`, `/login/`, `/api/auth/*`…) | worker 404 | PASS |
| `/api/contact` GET 405 JSON / POST 400\|503 JSON | 405 / 503 JSON | PASS |
| `/api/partnerships` GET+POST **410** JSON | `retired` → 410 JSON | PASS |
| `/api/newsletter/subscribe` GET+POST **410** | candidat : **405** JSON / **503** JSON (fail-closed) | **FAIL** ×2 |
| `/api/newsletter/confirm` GET+POST **410** JSON | candidat : **503 HTML** | **FAIL** ×2 |

**Verdict : le même contrôle échouerait sur Astro 7** — 10 écarts, tous des **divergences de lignée** (copy éditoriale + design fail-closed 503 vs retired 410), **pas des régressions fonctionnelles**. Le contrôle ne doit être utilisé verbatim comme gate Astro 7 qu'après réconciliation (commit de code → revalidation complète) ; sinon recommandation : **Option A** (wrangler local, sans ce gate CI) et protocole post-deploy Phase 6. Le contrôle n'a été ni désactivé ni assoupli.

## 6. Condition 3 — Isolation Cloudflare et secrets Worker : BLOCKED / UNKNOWN

- Re-vérifié : aucune variable `CLOUDFLARE_*`, pas de `~/.wrangler`, `api.cloudflare.com` → `000`. **Éléments manquants :** API token lecture (Workers Scripts:Read, D1:Read, R2:Read) + egress réseau vers `api.cloudflare.com`.
- **Isolation (Worker/D1/R2/2 rate limiters) :** IDs exacts, association Preview, bindings effectifs, non-partage avec Production — **non confirmables** ; ne pas se limiter aux noms `*-preview`. Comparaison Production↔Preview impossible sans inventaire Production. Mitigation inchangée : 0 écriture D1 active (gates 503) et 0 écriture R2 dans le code.
- **Secrets Worker :**

| Secret | Worker | Présence | Résultat |
|---|---|---|---|
| RESEND_API_KEY | `hostdebitmedia-preview` | UNKNOWN | BLOCKED |
| TURNSTILE_SECRET_KEY | `hostdebitmedia-preview` | UNKNOWN | BLOCKED |

  Distincts du secret **Actions** `CLOUDFLARE_API_TOKEN` (lui prouvé **par exécution** : étape Deploy réussie du run 53015432300) — la preuve du premier ne valide pas les autres. Aucune valeur affichée ; aucune création/modification/suppression. Vérification recommandée (environnement autorisé, lecture) : dashboard Worker → Settings → Variables (présence) ou `wrangler secret list`. Absence de placeholder/vide : vérifiable via un POST `/api/contact` **après** déploiement autorisé (réponse structurée vs crash) — jamais avant, jamais par lecture de valeur.

## 7. Rollback — procédure documentaire (non exécutée)

1. **Pré-deploy** : `npx wrangler deployments list --config wrangler.jsonc` → enregistrer l'ID de version active et les 3–5 précédentes (fenêtre : 100 versions les plus récentes).
2. **Restauration** : `npx wrangler rollback <VERSION_ID> --config wrangler.jsonc -m "motif"` — crée un **nouveau déploiement à 100 %** du trafic ; ou dashboard (Deployments → ⋮ → Rollback) ; ou re-déploiement du checkout précédent.
3. **Restrictions officielles** : refusé si une ressource liée (KV/D1/R2/queue) a été supprimée/modifiée entre la version cible et l'active, ou si le cycle de vie d'une classe Durable Object a changé ; **les bindings ne sont pas modifiées par un rollback**.
4. **Limite D1** : un rollback Worker ne restaure **ni schéma ni données** D1 — sans objet ici (aucune migration ; 0002 intacte), mais toute future migration exigerait un export de sauvegarde préalable + autorisation séparée.
5. **Post-restauration** : vérifier worker stable, routes critiques 200, assets OK, 0 exception SSR (`wrangler tail`), bindings opérationnelles, Production inchangée.

## 8. Version Preview active — référence corrigée

- **ID exact : BLOCKED** (pas d'accès API).
- **Correction de la référence 6.1 :** le run `53015432300` a **réussi son étape Deploy** (étape 7) avant d'échouer à la vérification (étape 11) → la build **`deb208c2`** (Astro 5) a bien été publiée à ~18:16 le 2026-12-31 et **aucun run postérieur n'existe** → **la version active du worker Preview correspond à `deb208c2`**, pas à `53008113813`/`cae99371` (dernier succès *complet*). Le contenu live servi (fetch) reste un build Astro 5, cohérent avec cette correction. À confirmer par `wrangler deployments list` avant tout déploiement.

## 9. Contrôles de sécurité transversaux (fraîcheur 6.2)

Contact **désactivé** (gate 503, GET 405 JSON) · Newsletter **désactivée** (gates 503 ; formulaire conditionnel non rendu) · **aucun email** envoyé · **aucune migration D1** exécutée (0002 intacte, jamais appliquée) · **aucune écriture D1/R2** · **aucune commande Cloudflare** (aucun accès) · Preview **non indexable** (robots.txt runtime sans sitemap production + meta noindex build + garde workers.dev) · **canonicals → Production** · **Production inchangée** · **aucun déploiement ni merge ni modification de code/config/workflow** dans cette phase. Aucune anomalie détectée.

## 10. Blocages résiduels (conditions manquantes pour GO)

1. **CI verte sur le HEAD exact** — push par le responsable du dépôt (§3) puis run `validate.yml` vert sur le SHA courant (post-commits docs).
2. **Preuve d'isolation Cloudflare** — protocole lecture : `wrangler whoami` / `deployments list` / `d1 list` / `d1 info hdmedia-newsletter-preview` / `r2 bucket list` + comparaison explicite aux ressources Production.
3. **Présence des secrets Worker** — `wrangler secret list` / dashboard (lecture, sans valeurs).
4. **ID de version active** — `wrangler deployments list` (pré-deploy obligatoire, étape 1 de la procédure rollback).
5. **Réconciliation du script `verify-public-functionality`** — si l'Option B (workflow_dispatch) est choisie ; sinon non bloquant (Option A recommandée).

## 11. Risques techniques

- **Gate rouge attendu en cas d'Option B** : le workflow déploierait puis échouerait à `verify-public-functionality` (10 écarts documentés) — déploiement réel malgré le X rouge ; à accepter explicitement ou réconcilier avant.
- **Validité du token Actions** : prouvée au 2026-12-31, non garantie à date d'un futur déploiement.
- **Isolation non prouvée** : mitigation structurelle (0 écriture) ; le déploiement lui-même ne modifie ni base ni bucket.
- **Rollback contraint** : refus possible si ressources modifiées entre versions — alternative re-déploiement checkout.
- **Version active corrigée** : toute comparaison avant/après déploiement doit prendre `deb208c2` comme état initial, pas `cae99371`.

## 12. Verdict final

**`PREVIEW_DEPLOYMENT_READY: CONDITIONAL`** — le candidat (`3183f8c…`, delta docs-only depuis `ace2393f` techniquement validé) reste prêt sur les plans intégrité, workflow, rollback et sécurité ; l'incident historique est **élucidé et non bloquant** (KNOWN_RISK documenté, cause = régression éditoriale Astro 5 attrapée par le gate, sans impact sur le candidat) ; les conditions restantes sont strictement externes et précisément listées (§10). **GO refusé faute de preuves** : CI, isolation Cloudflare, secrets Worker et ID de version ne sont pas prouvés — aucune hypothèse, aucune preuve partielle.

**`PREVIEW_DEPLOYMENT_AUTHORIZATION: NOT GRANTED`** — aucun `wrangler deploy`, aucun `workflow_dispatch`, aucun merge, aucune migration, aucune écriture Cloudflare. Attente d'une autorisation distincte et explicite avant toute publication Preview.

*Livrable associé : `phase6.2-external-gates-checklist.csv`. Rapports antérieurs conservés sans modification.*
