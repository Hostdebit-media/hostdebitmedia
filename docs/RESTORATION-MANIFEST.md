# Hostdebit Media — manifeste de restauration

Branche cible : `feat/astro-content-collections`  
Référence de comparaison : crawl production du 2026-12-29 (job `41e73c84-f301-4457-a4f0-5b056e4e975e`)  
Stockage source observé : bucket R2 `hdmedia-media-production` (inventaire en lecture seule : 78 objets, dont 29 sous `downloads/` et 49 sous `editorial/`).

> Ce document est un manifeste de travail, pas une preuve de restauration. Les noms d'objets indiqués comme « candidat » doivent être confirmés par une correspondance exacte de clé R2, taille, type MIME et contenu avant toute copie. Aucun objet de production ne doit être modifié. Le Preview ne doit pas recevoir de binding vers le bucket R2 de production.

## 1. Routes historiques absentes du Preview

### 1.1 Pages de templates

| Route historique | Source attendue | Action | État |
|---|---|---|---|
| `/templates/client-approval-workflow-tracker/` | Contenu original de production + ressources associées | Restaurer le HTML/contenu, SEO et liens de téléchargement | À faire |
| `/templates/client-intake/` | Contenu original de production + ressources associées | Restaurer le HTML/contenu, SEO et liens de téléchargement | À faire |
| `/templates/client-onboarding-questionnaire/` | Contenu original de production + ressources associées | Restaurer le HTML/contenu, SEO et liens de téléchargement | À faire |
| `/templates/client-onboarding/` | Contenu original de production + ressources associées | Restaurer le HTML/contenu, SEO et liens de téléchargement | À faire |
| `/templates/monthly-client-reporting/` | Contenu original de production + ressources associées | Restaurer le HTML/contenu, SEO et liens de téléchargement | À faire |

### 1.2 Routes de téléchargement

L'inventaire R2 complet a maintenant été relu en lecture seule (78 objets). Les correspondances ci-dessous restent des candidates : la clé existe, mais le lien exact entre chaque route publique et chaque objet doit encore être confirmé dans le HTML source de production.

| Route historique | Clé R2 candidate | Vérification requise |
|---|---|---|
| `/downloads/agency-operations-toolkit-v2/` | `downloads/agency-operations-toolkit-v2.xlsx` | Confirmer clé, taille, MIME et checksum |
| `/downloads/client-intake-form-v2/` | `downloads/client-intake-form-template-v2.txt` ou `downloads/digital-agency-client-intake-form-v2.txt` | Identifier extension et clé exacte |
| `/downloads/client-onboarding-questionnaire-v2/` | `downloads/client-onboarding-questionnaire-v2.txt` | Identifier extension et clé exacte |
| `/downloads/onboarding-checklist-v1/` | `downloads/onboarding-v1-1.xlsx` (candidat à confirmer) | Identifier extension et clé exacte |
| `/downloads/client-intake-form-v1/` | `downloads/digital-agency-client-intake-v1.txt` ou `downloads/client-intake-v1.txt` | Identifier extension et clé exacte |
| `/downloads/client-onboarding-questionnaire-v1/` | `downloads/client-onboarding-questionnaire-v1.txt` | Identifier extension et clé exacte |
| `/downloads/monthly-client-reporting-v2/` | `downloads/monthly-client-reporting-checklist-v2.txt` | Identifier extension et clé exacte |
| `/downloads/monthly-client-reporting-v1/` | `downloads/monthly-client-reporting-v1.txt` | Identifier extension et clé exacte |
| `/downloads/client-approval-tracker-v2/` | `downloads/client-approval-tracker-v2.csv` | Identifier extension et clé exacte |
| `/downloads/client-approval-tracker-v1/` | `downloads/client-approval-tracker-v1.csv` | Identifier extension et clé exacte |
| `/downloads/agency-operations-calculators-v1/` | `downloads/agency-operations-calculators-v1.html` | Confirmer clé et comportement attendu |
| `/downloads/agency-reporting-cost-calculator-v1/` | `downloads/agency-reporting-cost-calculator-v1.html` | Confirmer clé et comportement attendu |
| `/downloads/agency-operations-calculator-tests-v1/` | `downloads/agency-operations-calculator-tests-v1.csv` | Identifier extension et clé exacte |
| `/downloads/agency-reporting-workload-tco-v1/` | `downloads/hostdebitmedia-reporting-workload-tco-v1.csv` | Confirmer clé, MIME et checksum |
| `/downloads/independent-agency-workflow-test-results-v1/` | `downloads/independent-agency-workflow-test-results-v1.csv` | Identifier extension et clé exacte |

**Important :** les fichiers HTML peuvent être des outils interactifs et non de simples pièces jointes. Il faut inspecter leur contenu, leurs dépendances et leur comportement avant de choisir entre page HTML dédiée et téléchargement.

### 1.3 Flux RSS

| Route | Action | État |
|---|---|---|
| `/rss.xml` | Reconstituer un flux RSS valide à partir des contenus publiés, avec URL canoniques de production, dates et titres réels. Vérifier les champs et le comportement du flux d'origine. | À faire |

## 2. Inventaire des ressources R2

État d'inventaire antérieur : 78 objets au total, répartis en 29 fichiers sous `downloads/` et 49 ressources sous `editorial/`.

### 2.1 Téléchargements

Clés exactes confirmées dans l'inventaire complet en lecture seule (29 objets au total) :

- `downloads/agency-operations-toolkit-v2.xlsx`
- `downloads/agency-reporting-workload-tco-v1.csv`
- `downloads/agency-workflow-sql-reference-tests-v1.csv`
- `downloads/agency-operations-calculators-v1.html`
- `downloads/agency-reporting-cost-calculator-v1.html`
- `downloads/website-content-checklist-template-v1.xlsx`

Autres clés de téléchargement confirmées : `downloads/agency-acceptance-gate-tests.csv`, `downloads/agency-onboarding-trigger-tests.csv`, `downloads/client-approval-tracker-v1.csv`, `downloads/client-approval-tracker-v2.csv`, `downloads/client-intake-form-template-v2.txt`, `downloads/client-intake-v1.txt`, `downloads/client-onboarding-email-template-v1.txt`, `downloads/client-onboarding-questionnaire-v1.txt`, `downloads/client-onboarding-questionnaire-v2.txt`, `downloads/client-sign-off-template-v1.txt`, `downloads/client-welcome-packet-template-v1.txt`, `downloads/digital-agency-client-intake-form-v2.txt`, `downloads/digital-agency-client-intake-v1.txt`, `downloads/hostdebitmedia-agency-reporting-dashboard-v1.html`, `downloads/hostdebitmedia-reporting-evaluation-protocol-v1.txt`, `downloads/hostdebitmedia-reporting-workload-reference-v1.sql`, `downloads/hostdebitmedia-reporting-workload-tco-v1.csv`, `downloads/monthly-client-reporting-checklist-v2.txt`, `downloads/monthly-client-reporting-v1.txt`, `downloads/onboarding-v1-1.xlsx`, `downloads/planable-recurpost-cost-scenarios.csv`, `downloads/website-content-checklist-template-v1.txt`, `downloads/website-content-checklist-template-v1.xlsx`. L'inventaire contient donc bien 29 objets, mais les 29 ne correspondent pas nécessairement aux 15 routes manquantes.

### 2.2 Images et ressources éditoriales

Les 49 objets sous `editorial/` doivent être inventoriés avec au minimum :

- clé exacte ;
- taille en octets ;
- type MIME ;
- ETag/checksum disponible ;
- dimensions d'image lorsque applicable ;
- URL/page de production qui référence l'objet ;
- destination locale proposée dans le dépôt.

Créer ensuite une table de correspondance stable entre les références d'images des pages et les fichiers copiés dans le dépôt. Ne pas remplacer une image par une image générique.

## 3. Contenus originaux à rétablir

La comparaison production/Preview a révélé des réductions de contenu importantes. Les pages suivantes doivent être réconciliées avec leur source originale, sans réécriture éditoriale arbitraire :

- `/`
- `/about/`
- `/disclosures/`
- `/editorial-policy/`
- `/how-we-test/`
- `/newsletter/privacy/`
- `/start-here/`
- `/software/`
- `/workflows/`
- `/topics/client-reporting/`
- `/topics/client-onboarding/`
- `/topics/content-approvals/`

La page d'accueil doit notamment retrouver le H1 observé en production : « Software, workflows and templates for small digital agencies. » Le slogan, les modules, les liens, les images, la navigation et le footer doivent être comparés à la production.

## 4. Procédure de restauration sûre

1. Exporter l'inventaire complet du bucket R2 en lecture seule.
2. Collecter les liens de téléchargement et références d'images depuis les pages de production.
3. Établir les correspondances route → objet(s) R2 → type MIME → checksum.
4. Copier les objets nécessaires vers le dépôt Git ou vers un bucket Preview distinct, après confirmation de l'isolation.
5. Restaurer les pages avec les contenus et métadonnées d'origine.
6. Implémenter les routes de téléchargement avec les mêmes chemins publics et les bons en-têtes HTTP.
7. Restaurer `/rss.xml`.
8. Tester chaque route, le contenu des fichiers, les liens, les images et les rendus desktop/mobile.

## 5. Critères de clôture

- [ ] 81 URL historiques inventoriées et comparées au Preview.
- [ ] Aucune URL historique manquante sans décision documentée (restauration ou redirection justifiée).
- [ ] Les 15 routes de téléchargement répondent avec le bon statut, le bon type MIME et les octets attendus.
- [ ] Les 5 pages de templates reprennent leur contenu original.
- [ ] `/rss.xml` est valide et expose les contenus publiés attendus.
- [ ] Les 49 ressources éditoriales ont été mappées ; toutes les ressources réellement utilisées sont disponibles sur Preview.
- [ ] Les pages institutionnelles et archives ont retrouvé leur contenu original.
- [ ] La page d'accueil a été comparée visuellement à la production sur desktop et mobile.
- [ ] `npm run check` et `npm run build` réussissent.
- [ ] Le crawl final ne révèle aucune route historique cassée.
- [ ] Le Worker Preview reste isolé des bases et buckets de production.
- [ ] PR #1 reste en brouillon et aucune fusion/déploiement production n'est effectué avant décision explicite.

## 6. État

Manifeste créé et enrichi avec l'inventaire R2 complet (78 clés : 29 téléchargements et 49 ressources éditoriales). Les correspondances route → objet restent à confirmer en comparant les liens des pages de production. Aucune donnée ni configuration de production n'a été modifiée.
