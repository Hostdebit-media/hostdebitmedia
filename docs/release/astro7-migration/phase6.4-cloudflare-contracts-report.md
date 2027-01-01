# Phase 6.4 — Clôture Cloudflare, ratification des contrats et finalisation CI

**Branche :** `feat/astro7-phase4-integration` · **SHA terminal reconstruit :** `44b64678d41bc42bb088b75a87de43db8c4ac746` (voir §2 — événement d'intégrité) · **Date :** 2027-01-01
**Statut : `PREVIEW_DEPLOYMENT_READY: NO`** — régression fonctionnelle critique **confirmée au runtime** ; correctif **validé localement mais NON appliqué** au candidat (approbation requise).
**`PREVIEW DEPLOYMENT AUTHORIZATION: NOT GRANTED`**

---

## 1. Résumé exécutif

Cette phase a produit **deux résultats majeurs** :

1. **Régression fonctionnelle critique découverte et diagnostiquée** : le candidat utilise `Astro.locals.runtime.env`, **API supprimée en Astro v6/v7** (getter qui lève) → **10 routes en HTTP 500 au runtime** (2 pages du sitemap, 2 routes R2, 6 handlers d'API). Aucune phase antérieure (parité statique, `astro check`, tests unitaires) ne pouvait la détecter — l'exécution locale du worker (`wrangler dev`, aucun déploiement) l'a révélée immédiatement.
2. **Correctif conçu, appliqué sur copie de test et validé de bout en bout** : migration vers `import { env } from "cloudflare:workers"` (6 fichiers + 1 déclaration de types) → **0 erreur 500, tous les contrats restaurés** (200/400/404/405/410/503 exacts), check 0/0/0, tests 26/26, build Complete. Le correctif n'est **pas appliqué** à la branche (modifications limitées aux tests autorisées ; code applicatif → approbation explicite requise).

Événements d'intégrité documentés (§2) : purge de `/tmp` (perte du clone d'intégration et de l'environnement Node) → **reconstruction complète vérifiable** de la branche (patches SHA-256 vérifiés, base récupérée de GitHub, lockfile régénéré, revalidation complète PASS, bundle de sauvegarde persistant) ; incident de hardlink lors du test du correctif, détecté et corrigé sans impact sur les objets git.

| Volet | Résultat |
|---|---|
| A — Isolation Cloudflare | **BLOCKED** (re-vérifié à frais) |
| B — Secrets Worker | **BLOCKED** (RESEND_API_KEY / TURNSTILE_SECRET_KEY : UNKNOWN) |
| C — Version active + rollback | **BLOCKED** pour l'ID exact ; référence `deb208c2` maintenue ; 4 niveaux documentés |
| D — Ratification D7 / D8–D10 | **PENDING_USER_DECISION** (analyses factuelles + contrats validés empiriquement) |
| E — Suite CI par contrat | **Implémentée et validée localement** (diff complet prêt ; application non autorisée) |
| F — CI GitHub | **BLOCKED** (branche toujours non publiée) |
| G — Sécurité | PASS (aucune opération interdite ; incident hardlink corrigé sans impact git) |

## 2. Événement d'intégrité et reconstruction de la branche (transparence)

**Purge de `/tmp`** (détectée en début de phase) : le clone d'intégration (`20f882a`), l'environnement Node 24, les artefacts `dist/` et la baseline Astro 5 ont été perdus. **Reconstruction intégrale, vérifiable** :

1. **Patches vérifiés** : SHA-256 de `0001-*.patch` et `0002-*.patch` = `d93880cd07693dfa…` / `17d2327444b3d0c5f…` (valeurs enregistrées Phase 4) ✓
2. **Base `f26b7b8a…` récupérée INTACTE depuis GitHub** (branche de session toujours à ce SHA ; l'objet n'existait plus localement) ✓
3. Chaîne re-committée (10 commits, **nouveaux SHAs** — horodatages git non reproductibles) : `f8801ab`(≡da9f801) → `f170458`(≡98ceb0d) → `bca439c`(≡bb26420, **lockfile régénéré** — l'original est irrécupérable ; dépendances directes exact-pinnées, 8776 lignes vs 8530) → `cae3677`→`571efa3`→`6a9aaba`→`55cb72e`→`c3ed390`→`60b0c34`→`44b6467` (rapports Phase 4→6.3 re-commités depuis le repo de session)
4. **Revalidation complète sur l'arbre reconstruit** : `npm ci` 387 paquets ✓ · `npm audit` **0** ✓ · tests **26/26** ✓ · schema **6/6** ✓ · check **0/0/0** ✓ · build **Complete** (56 pages) ✓
5. **Bundle de sauvegarde persistant** : `docs/release/astro7-migration/integration-branch-rebuild-44b6467.bundle` (956 KB, historique complet, vérifié `git bundle verify`)

**Conséquence : la chaîne de SHAs documentaire a changé** (`20f882a` → terminal reconstruit `44b6467`, contenu ≡). Les anciens SHAs restent référencés dans les rapports antérieurs comme enregistrement historique ; toute action CI/deploy vise désormais `git rev-parse HEAD` de la branche reconstruite.

**Incident hardlink (transparence)** : la copie de test du correctif (`cp -al`) partagait les inodes ; `edit_file` écrit in-place → les 6 fichiers corrigés ont transitoirement pollué l'arbre d'intégration. **Détecté** (6 modifications inattendues), **corrigé** (`git checkout --` → 0 modification, HEAD intact, objets git jamais touchés), **préservé** (fix sauvegardé dans `/tmp/fix-final/`). L'incident ne modifie aucune preuve : la revalidation (avant incident) et le bundle restent valides.

## 3. Résultat des contrôles Cloudflare (Volet A) — BLOCKED

Re-vérifié à frais : aucune variable `CLOUDFLARE_*`, pas de `~/.wrangler`, `api.cloudflare.com` → `000`. **Accès nécessaire :** token lecture seule (Workers Scripts:Read, D1:Read, R2:Read, Tail:Read post-deploy) + egress réseau, **responsable : opérateur Cloudflare autorisé**. Commandes prêtes (runbook 6.3 §7, inchangées). Aucune hypothèse positive déduite du blocage.

## 4. Isolation des ressources (Volet A) — BLOCKED

IDs exacts, associations, bindings effectives, non-partage Production : non confirmables depuis ce poste. Noms `*-preview` ≠ preuve. Mitigation structurelle inchangée : 0 écriture D1 active (gates 503) et 0 écriture R2 dans le code ; le déploiement ne modifie ni base ni bucket.

## 5. Présence des secrets (Volet B) — BLOCKED

| Secret | Worker | Présence | Statut |
|---|---|---|---|
| RESEND_API_KEY | `hostdebitmedia-preview` | UNKNOWN | BLOCKED |
| TURNSTILE_SECRET_KEY | `hostdebitmedia-preview` | UNKNOWN | BLOCKED |

Distincts du secret **Actions** `CLOUDFLARE_API_TOKEN` (prouvé par exécution, run 53015432300). Vérification quand l'accès existera : `wrangler secret list --name hostdebitmedia-preview` (noms uniquement, jamais de valeurs).

## 6. Version Worker active et rollback (Volet C) — BLOCKED (ID)

Référence maintenue : build **`deb208c2`** (Astro 5, déployée 2026-12-31 ~18:16Z, aucun run postérieur). **ID de version : à relever via `wrangler deployments list` avant tout déploiement.** Distinctions run GitHub / commit Git / Worker Version / Deployment documentées (6.2 §8). Rollback 4 niveaux confirmés (Worker via `wrangler rollback <VERSION_ID>`, fenêtre 100 versions, refus si ressources modifiées, bindings préservées, **D1 jamais restauré par un rollback** — sans objet, migration 0002 non appliquée).

## 7. Décision D7 — Politique Privacy / Resend : PENDING_USER_DECISION

**Analyse factuelle du code :** `sendResend()` (`src/lib/newsletter.ts`) poste vers `https://api.resend.com/emails` (adresse email + lien de confirmation) **uniquement quand `NEWSLETTER_ENABLED === "true"`**. Aujourd'hui (flags off) **aucune donnée n'est traitée par Resend** ; le chemin de traitement existe et est activable. La notice privacy du candidat mentionne Resend : **exacte pour le chemin activable, ne décrit aucun traitement en cours**. La branche historique (`astro-content-collections`) a retiré la mention ET retiré l'endpoint (410) — cohérente pour son contrat « retiré ». Les deux notices sont internes cohérentes ; le choix dépend du contrat produit (D8–D10).

**Recommandation (factuelle) :** conserver la mention Resend **avec un conditionnement explicite** (« les emails de confirmation sont envoyés via Resend lorsque la newsletter est activée ; aucune donnée n'est traitée tant qu'elle est désactivée »). **Ne pas supprimer la mention si le contrat D8–D10 retenu est « disabled-until-enabled »** (le service traiterait alors des données personnelles à l'activation). **Statut : PENDING_USER_DECISION** — aucune approbation inventée ; proposition de texte en attente de ratification (D7 lié à D8–D10).

## 8. Décision D8–D10 — Contrat API Newsletter : PENDING_USER_DECISION (contrats validés empiriquement)

Contrats **mesurés au runtime après correctif** (wrangler dev local, flags off, D1/R2 locaux) :

| Endpoint | Méthode | Statut mesuré | Content-Type | Corps | Écriture D1 | Envoi Resend |
|---|---|---|---|---|---|---|
| `/api/contact` | GET | **405** | application/json | `{"error":"Method not allowed."}` | non | non |
| `/api/contact` | POST invalide | **503** | application/json | erreur structurée | non | non |
| `/api/newsletter/subscribe` | GET | **405** | application/json | erreur structurée | non | non |
| `/api/newsletter/subscribe` | POST | **503** | application/json | `{"error":"Newsletter subscriptions are temporarily unavailable."}` | non | non |
| `/api/newsletter/confirm` | GET/POST | **503** | text/html | page « unavailable » | non | non |
| `/api/newsletter/unsubscribe` | GET/POST | **503** | text/html | page « unavailable » | non | non |
| `/api/partnerships` | GET/POST | **410** | application/json | retired | non | non |

**Formalisation proposée** : 503 = désactivé temporairement (chemin d'activation : flag + secrets + migrations) · 410 = retiré définitivement · 405 = méthode interdite · les gates fail-closed précèdent toute validation/écriture · aucun email jamais envoyé tant que désactivé. **Statut : PENDING_USER_DECISION** — le gate contractuel utilisera le contrat ratifié ; 503≠410 jamais assimilés sans justification (RFC 9110 documentée en 6.3).

## 9. Diff de la suite CI et du correctif (Volet E) — prêts, NON appliqués

Deux diffs complets dans `phase6.4-ci-contract-validation.md` :
1. **`scripts/verify-preview-contracts.mjs`** (nouveau fichier, ~180 lignes) — 12 domaines : homepage/header-footer, institutionnelles, contact fail-closed, newsletter **comportementale** (aucun `<form` rendu quand désactivée), privacy+cookies (assertion D7 suspendue), sitemap/RSS/canonicals/noindex sur les 66 destinations, robots.txt (assertion scoped au hostname workers.dev), redirects 301, retirés 404, endpoints par contrat (404/405/410/503 distingués), security headers (bloc historique verbatim).
2. **Correctif runtime** (`fix-proposal.diff`, 156 lignes, 6 fichiers + `src/cloudflare-env.d.ts`) — cf. §10.

Aucun workflow de déploiement modifié ; aucun code applicatif modifié **sur la branche** (le correctif vit dans la copie de test et les livrables).

## 10. Résultats des tests — régression runtime, correctif et validation (Volets E/D)

**Méthode :** `wrangler dev` local (workerd, bindings locaux D1/R2 vides, flags off, aucun credential, aucun déploiement) sur la build du candidat — puis sur la build corrigée.

**Avant correctif (candidat `44b6467` tel quel) :**

| Route | Contrat attendu | Mesuré | Cause |
|---|---|---|---|
| `/contact/` | 200 fail-closed | **500** | `locals.runtime.env` supprimé (contact.astro) |
| `/newsletter/` | 200 sans form | **500** | idem (newsletter.astro) |
| POST `/api/contact` | 400/503 JSON | **500** | idem (api/contact.ts getEnv) |
| POST `/api/newsletter/subscribe` | 503 JSON | **500** | idem (lib/newsletter.ts getNewsletterEnv) |
| GET+POST `/api/newsletter/confirm` | 503 HTML | **500** | idem |
| GET+POST `/api/newsletter/unsubscribe` | 503 HTML | **500** | idem |
| GET `/downloads/[slug]` | 200 (R2) ou 404/503 | **500** | idem (downloads/[slug].ts:54) |
| GET `/media/...` (clé approuvée) | 200 (R2) ou 404 | **500** | idem (media/[...path].ts:20) |
| robots.txt, partnerships, GET subscribe, privacy, pages statiques, redirects | — | **conformes** | n'accèdent pas à l'API retirée |

**Après correctif (6 fichiers + déclaration) :** check **0/0/0** · tests **26/26** · build **Complete** · suite contractuelle : **0×500** ; échecs résiduels = 2 **artefacts d'environnement local documentés** : ① HSTS absent sur `/start-here/` en **http** (le middleware n'ajoute HSTS qu'en `https:` — présent sur le preview réel en https ; code middleware déterministe) ; ② `/downloads/…` → 404 car **R2 local vide** (Miniflare) — les objets existent en R2 réel. robots.txt : assertion skippée (hostname non-workers.dev, scoped par conception).

**Script historique vs candidat corrigé : exactement les 10 divergences prédites** (2 home + 2 newsletter + 2-3 privacy incl. interdits « Resend »/« 24 hours » + robots artefact local + statuts 405/503 vs 410) — preuve empirique que la séparation lignées/contrats est complète et que le gate historique échoue fermé.

**Leçon de détection enregistrée :** `astro check` ne voit pas l'API retirée (cast via `unknown`), les tests unitaires mockent `locals` — **seule l'exécution du worker** détecte la régression. Le nouveau gate pré-deploy devient : suite contractuelle contre `wrangler dev` (local, sans déploiement) avant toute publication.

## 11. État GitHub (Volet F) — BLOCKED

Branche toujours **404** sur GitHub ; 0 run sur les nouveaux SHAs (re-vérifié sur `20f882a` et par absence de publication). `CI_STATUS: BLOCKED`. Commandes exactes inchangées (push depuis un environnement autorisé ; la CI visera le HEAD courant après le commit docs 6.4 et, si approuvés, les commits correctif+suite). Aucun test local substitué à la CI.

## 12. Risques résiduels

1. **Régression runtime non corrigée sur la branche** — le candidat commité est **indéployable** (2 pages sitemap en 500). Action : approbation du diff → commit → revalidation complète → CI.
2. **Lockfile régénéré** — résolution fraîche ≠ octets d'origine ; les transitifs peuvent différer de la build Phase 5. Atténuation : dépendances directes exact-pinnées + revalidation intégrale déjà PASS sur le nouvel arbre.
3. **Chaîne de SHAs changée** — toute référence externe au candidat doit pointer vers la branche (HEAD courant), pas vers les anciens SHAs.
4. CF isolation/secrets/version — inchangés (BLOCKED, opérateur requis).
5. Décisions D7/D8–D10 en attente — le gate contractuel final dépend de la ratification.

## 13. Verdict final

**`PREVIEW_DEPLOYMENT_READY: NO`** — régression fonctionnelle critique **confirmée au runtime** sur le candidat tel que commité ; le correctif validé localement n'est pas appliqué (approbation requise), et les preuves Cloudflare restent indisponibles. Chemin de sortie précis : ① ratifier/approuver le correctif (7 fichiers) et la suite CI → ② commits → revalidation complète (ci/audit/tests/check/build + suite contractuelle wrangler dev) → ③ push + CI verte → ④ preuves Cloudflare (isolation, secrets, version ID) → ré-évaluation vers CONDITIONAL puis YES.

**`CLOUDFLARE_ISOLATION: BLOCKED`** · **`WORKER_SECRETS: BLOCKED`** · **`ACTIVE_WORKER_VERSION: BLOCKED`** · **`PRIVACY_D7: PENDING_USER_DECISION`** · **`NEWSLETTER_API_CONTRACT: PENDING_USER_DECISION`** · **`CI_RECONCILIATION: CONDITIONAL`** · **`GITHUB_CI: BLOCKED`** · **`PREVIEW_DEPLOYMENT_READY: NO`** · **`PREVIEW_DEPLOYMENT_AUTHORIZATION: NOT GRANTED`**

**ARRÊT respecté :** aucun déploiement, aucun `workflow_dispatch`, aucun merge, aucune migration, aucune écriture Cloudflare ; aucun secret exposé ; Contact/Newsletter désactivés ; Production inchangée ; migration 0002 non appliquée.

*Livrables associés : `phase6.4-cloudflare-verification-checklist.csv` · `phase6.4-ci-contract-validation.md` (diff complet + résultats). Rapports antérieurs conservés.*
