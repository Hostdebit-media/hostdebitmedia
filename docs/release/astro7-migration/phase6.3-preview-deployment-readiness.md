# Phase 6.3 — Preview Deployment Readiness (synthèse opérationnelle)

**Date :** 2027-01-01 · **Branche :** `feat/astro7-phase4-integration` · **Complément de :** `phase6.3-ci-reconciliation-report.md`
**`PREVIEW_DEPLOYMENT_READY: CONDITIONAL` · `PREVIEW DEPLOYMENT AUTHORIZATION: NOT GRANTED`**

## Gates

| Gate | Valeur | Condition pour verdir |
|---|---|---|
| `CI_RECONCILIATION` | **CONDITIONAL** | Validation utilisateur du diff (rapport §3) → commit code → revalidation complète → CI verte sur le HEAD |
| `OPTION_A_TECHNICAL_READINESS` | **PASS** | — (validée localement ; prérequis CF suivis dans le gate isolation) |
| `CLOUDFLARE_ISOLATION` | **BLOCKED** | Exécution des commandes lecture seule (rapport §7) depuis l'environnement autorisé + comparaison explicite preview/production |
| `PREVIEW_DEPLOYMENT_READY` | **CONDITIONAL** | Toutes les lignes ci-dessus + secrets + version ID |

## Runbook opérateur (aucune étape exécutée — à valider puis autoriser étape par étape)

1. **Push + CI** (responsable du dépôt) : `git push github feat/astro7-phase4-integration` → attendre `validate.yml` vert sur le HEAD courant.
2. **Réconciliation CI** (si Option B souhaitée) : valider le diff rapport §3 → commit `scripts/verify-preview-contracts.mjs` + workflow → push → CI verte.
3. **Preuves Cloudflare** : commandes rapport §7 → enregistrer IDs/bindings/non-partage + présence secrets (sans valeurs).
4. **Enregistrer la version stable** : `npx wrangler deployments list --config wrangler.jsonc` (référence actuelle attendue = build `deb208c2`, Astro 5).
5. **Build anti-indexée** : `PUBLIC_ROBOTS="noindex, nofollow" npm run build` (validé localement : 56/56 noindex, canonicals intacts). Jamais pour une build Production.
6. **Publication** (AUTORISATION EXPLICITE REQUISE) : `npx wrangler deploy --config wrangler.jsonc` — worker verrouillé par le `name` du config ; jamais de `--name` autre ; aucune étape D1/R2.
7. **Validation post-deploy** : plan HTTP (rapport §11) + `wrangler tail` (0 exception) + comparaison avant/après + scripts `verify-preview-*` adaptés au contrat.
8. **Rollback si déclencheur** (13 déclencheurs Phase 6 §15) : `npx wrangler rollback <VERSION_ID> --config wrangler.jsonc -m "motif"` — autorisation spécifique ; ne restaure pas D1 ; vérification HTTP ensuite.

## État des artefacts locaux

- `dist/` du workspace = **build Option A anti-indexée** (test §5 du rapport) — prête à l'upload *après* autorisation uniquement ; re-buildable à l'identique.
- Aucune modification de code/config/workflow : le diff de réconciliation vit uniquement dans le rapport.

## Blocages → actions concrètes

| Blocage | Action concrète | Responsable |
|---|---|---|
| CI BLOCKED | Push branche + attendre validate.yml vert | Responsable du dépôt |
| Isolation CF BLOCKED | Commandes §7 (lecture seule) avec token Read | Opérateur Cloudflare autorisé |
| Secrets worker UNKNOWN | `wrangler secret list --name hostdebitmedia-preview` | Opérateur Cloudflare autorisé |
| Version ID inconnu | `wrangler deployments list` avant deploy | Opérateur Cloudflare autorisé |
| Réconciliation non appliquée | Valider le diff → commit code → revalidation | Utilisateur puis agent |
| Décision D7 (Resend dans privacy) | Choisir hygiène (commit contenu) ou exception documentée | Utilisateur |
