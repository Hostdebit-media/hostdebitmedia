# Hostdebit Media — manifeste de restauration

Branche cible : `feat/astro-content-collections`  
Référence de comparaison : crawl production du 2026-12-29 (job `41e73c84-f301-4457-a4f0-5b056e4e975e`)  
Stockage source observé : bucket R2 `hdmedia-media-production` (inventaire en lecture seule : 78 objets, dont 29 sous `downloads/` et 49 sous `editorial/`).

> Ce document est un manifeste de travail, pas une preuve de restauration. Les noms d'objets indiqués comme « candidat » doivent être confirmés par une correspondance exacte de clé R2, taille, type MIME et contenu avant toute copie. Aucun objet de production ne doit être modifié. Le Preview ne doit pas recevoir de binding vers le bucket R2 de production.

## 1. Routes historiques absentes du Preview

### 1.1 Pages de templates

| Route historique | Source attendue | Action | État |
|---|---|---|---|
| `/templates/client-approval-workflow-tracker/` | Crawl production `41e73c84-f301-4457-a4f0-5b056e4e975e` | Source Markdown archivée et route Astro restaurée | Implémenté, tests runtime à faire |
| `/templates/client-intake/` | Crawl production `41e73c84-f301-4457-a4f0-5b056e4e975e` | Source Markdown archivée et route Astro restaurée | Implémenté, tests runtime à faire |
| `/templates/client-onboarding-questionnaire/` | Crawl production `41e73c84-f301-4457-a4f0-5b056e4e975e` | Source Markdown archivée et route Astro restaurée | Implémenté, tests runtime à faire |
| `/templates/client-onboarding/` | Crawl production `41e73c84-f301-4457-a4f0-5b056e4e975e` | Source Markdown archivée et route Astro restaurée | Implémenté, tests runtime à faire |
| `/templates/monthly-client-reporting/` | Crawl production `41e73c84-f301-4457-a4f0-5b056e4e975e` | Source Markdown archivée et route Astro restaurée | Implémenté, tests runtime à faire |

### 1.2 Routes de téléchargement

L'inventaire R2 complet a maintenant été relu en lecture seule (78 objets). Les correspondances ci-dessous restent des candidates : la clé existe, mais le lien exact entre chaque route publique et chaque objet doit encore être confirmé dans le HTML source de production.

| Route historique | Clé R2 candidate | Vérification requise |
|---|---|---|
| `/downloads/agency-operations-toolkit-v2/` | `downloads/agency-operations-toolkit-v2.xlsx` | Fichier copié ; vérifier le comportement HTTP et le checksum après déploiement |
| `/downloads/client-intake-form-v2/` | `downloads/client-intake-form-template-v2.txt` ou `downloads/digital-agency-client-intake-form-v2.txt` | Fichier copié ; lien source confirmé par la page originale |
| `/downloads/client-onboarding-questionnaire-v2/` | `downloads/client-onboarding-questionnaire-v2.txt` | Identifier extension et clé exacte |
| `/downloads/onboarding-checklist-v1/` | `downloads/onboarding-v1-1.xlsx` (candidat à confirmer) | Identifier extension et clé exacte |
| `/downloads/client-intake-form-v1/` | `downloads/digital-agency-client-intake-v1.txt` ou `downloads/client-intake-v1.txt` | Identifier extension et clé exacte |
| `/downloads/client-onboarding-questionnaire-v1/` | `downloads/client-onboarding-questionnaire-v1.txt` | Identifier extension et clé exacte |
| `/downloads/monthly-client-reporting-v2/` | `downloads/monthly-client-reporting-checklist-v2.txt` | Identifier extension et clé exacte |
| `/downloads/monthly-client-reporting-v1/` | `downloads/monthly-client-reporting-v1.txt` | Identifier extension et clé exacte |
| `/downloads/client-approval-tracker-v2/` | `downloads/client-approval-tracker-v2.csv` | Identifier extension et clé exacte |
| `/downloads/client-approval-tracker-v1/` | `downloads/client-approval-tracker-v1.csv` | Identifier extension et clé exacte |
| `/downloads/agency-operations-calculators-v1/` | `downloads/agency-operations-calculators-v1.html` | Fichier copié ; vérifier le rendu interactif et les dépendances |
| `/downloads/agency-reporting-cost-calculator-v1/` | `downloads/agency-reporting-cost-calculator-v1.html` | Confirmer clé et comportement attendu |
| `/downloads/agency-operations-calculator-tests-v1/` | `downloads/agency-operations-calculator-tests-v1.csv` | Identifier extension et clé exacte |
| `/downloads/agency-reporting-workload-tco-v1/` | `downloads/hostdebitmedia-reporting-workload-tco-v1.csv` | Fichier copié ; vérifier le comportement HTTP et le checksum après déploiement |
| `/downloads/independent-agency-workflow-test-results-v1/` | `downloads/independent-agency-workflow-test-results-v1.csv` | Identifier extension et clé exacte |

**Important :** les fichiers HTML peuvent être des outils interactifs et non de simples pièces jointes. Il faut inspecter leur contenu, leurs dépendances et leur comportement avant de choisir entre page HTML dédiée et téléchargement.

### 1.3 Flux RSS

| Route | Action | État |
|---|---|---|
| `/rss.xml` | Endpoint Astro RSS 2.0 ajouté à partir des contenus publiés, avec URL canoniques, titres, extraits et dates source. Validation HTTP/XML après déploiement encore requise. | Implémenté, test runtime à faire |

## 2. Inventaire des ressources R2

État d'inventaire antérieur : 78 objets au total, répartis en 29 fichiers sous `downloads/` et 49 ressources sous `editorial/`.

### 2.1 Téléchargements

Clés exactes confirmées dans l'inventaire complet en lecture seule (29 objets au total). Les 15 ressources liées aux routes manquantes ont été copiées dans `public/downloads/` :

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

Les cinq pages de templates ont été extraites du crawl de production, archivées sans réécriture dans `migration/source-templates/` et intégrées à la route Astro `src/pages/templates/[slug].astro`. Le rendu désactive le HTML brut dans Markdown et réécrit les liens absolus du domaine en liens internes. Les images d'origine ne sont pas encore restaurées ; les références d'image ont été remplacées par leur texte alternatif pour éviter les images cassées.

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

- [x] Inventaire des 78 objets R2 effectué en lecture seule.
- [x] Les 15 fichiers de téléchargement correspondants ont été copiés dans `public/downloads/`.
- [x] Les cinq sources originales de templates ont été archivées et leurs routes Astro ajoutées.
- [x] Les cinq routes de templates ajoutées au sitemap.
- [ ] 81 URL historiques inventoriées et comparées au Preview.
- [ ] Aucune URL historique manquante sans décision documentée (restauration ou redirection justifiée).
- [ ] Les 15 routes de téléchargement répondent avec le bon statut, le bon type MIME et les octets attendus (validation runtime en attente).
- [x] Les 5 pages de templates sont reconstruites à partir des captures Markdown originales ; validation visuelle et des liens encore à faire.
- [x] `/rss.xml` répond en HTTP 200 sur Preview et expose 43 éléments RSS ; validation XML stricte et comparaison au flux de production encore requises.
- [ ] Les 49 ressources éditoriales ont été mappées ; toutes les ressources réellement utilisées sont disponibles sur Preview.
- [ ] Les pages institutionnelles et archives ont retrouvé leur contenu original.
- [ ] La page d'accueil a été comparée visuellement à la production sur desktop et mobile.
- [ ] `npm run check` et `npm run build` réussissent.
- [ ] Le crawl final ne révèle aucune route historique cassée.
- [ ] Le Worker Preview reste isolé des bases et buckets de production.
- [ ] PR #1 reste en brouillon et aucune fusion/déploiement production n'est effectué avant décision explicite.

## 6. État

Restauration initiale engagée : 15 fichiers R2 copiés dans le dépôt, cinq pages de templates extraites et routées, endpoint de téléchargement ajouté, sitemap mis à jour et endpoint RSS 2.0 implémenté à partir des snapshots publiés. Le commit de correction des templates et son déploiement Preview ont réussi. Une route template a été testée en HTTP 200 ; les autres tests Browser Rendering sont partiellement bloqués par la limitation de débit. Les 15 téléchargements et les calculateurs HTML restent à valider en HTTP réel. Le sitemap Preview répond en HTTP 200 avec 65 URL, inclut les cinq templates et exclut `/search/`. `robots.txt` répond en HTTP 200 et autorise le crawl du Preview sans y annoncer le sitemap de production. Le flux RSS répond en HTTP 200 et expose 43 éléments. Les liens des templates révèlent des références vers 3 couvertures sous `/editorial/` qui ne sont pas encore restaurées. Les 49 ressources éditoriales restent à inventorier et à restaurer. Aucune donnée ni configuration de production n'a été modifiée.
