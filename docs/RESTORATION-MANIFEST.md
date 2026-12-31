# Hostdebit Media — manifeste de restauration

Branche cible : `feat/astro-content-collections`  
Référence de comparaison : crawl production du 2026-12-29 (job `41e73c84-f301-4457-a4f0-5b056e4e975e`)  
Stockage source observé : bucket R2 `hdmedia-media-production` (inventaire en lecture seule : 78 objets, dont 29 sous `downloads/` et 49 sous `editorial/`).

> Ce document est un manifeste de travail, pas une preuve de restauration. Les noms d'objets indiqués comme « candidat » doivent être confirmés par une correspondance exacte de clé R2, taille, type MIME et contenu avant toute copie. Aucun objet de production ne doit être modifié. Le Preview ne doit pas recevoir de binding vers le bucket R2 de production.

## 1. Routes historiques absentes du Preview

### 1.1 Pages de templates

| Route historique | Source attendue | Action | État |
|---|---|---|---|
| `/templates/client-approval-workflow-tracker/` | Crawl production `41e73c84-f301-4457-a4f0-5b056e4e975e` | Source Markdown archivée et route Astro restaurée | HTTP 200 vérifié sur Preview le 30/12/2026 ; audit visuel explicitement écarté et non bloquant |
| `/templates/client-intake/` | Crawl production `41e73c84-f301-4457-a4f0-5b056e4e975e` | Source Markdown archivée et route Astro restaurée | HTTP 200 vérifié sur Preview le 30/12/2026 ; audit visuel explicitement écarté et non bloquant |
| `/templates/client-onboarding-questionnaire/` | Crawl production `41e73c84-f301-4457-a4f0-5b056e4e975e` | Source Markdown archivée et route Astro restaurée | HTTP 200 vérifié sur Preview le 30/12/2026 ; audit visuel explicitement écarté et non bloquant |
| `/templates/client-onboarding/` | Crawl production `41e73c84-f301-4457-a4f0-5b056e4e975e` | Source Markdown archivée et route Astro restaurée | HTTP 200 vérifié sur Preview le 30/12/2026 ; audit visuel explicitement écarté et non bloquant |
| `/templates/monthly-client-reporting/` | Crawl production `41e73c84-f301-4457-a4f0-5b056e4e975e` | Source Markdown archivée et route Astro restaurée | HTTP 200 vérifié sur Preview le 30/12/2026 ; audit visuel explicitement écarté et non bloquant |

### 1.2 Routes de téléchargement

L'inventaire R2 complet a été relu en lecture seule (78 objets). Les routes publiques et leurs fichiers locaux ont été vérifiés en HTTP sur Preview. La correspondance exacte entre certains noms de fichiers locaux et les clés R2 d'origine reste à réconcilier ; aucune écriture R2 n'a été effectuée.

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

**Calculateurs HTML :** les deux fichiers ont été inspectés et testés dans un navigateur sur Preview. Ils sont autonomes, sans requêtes externes. Les quatre modèles du calculateur d'opérations affichent leurs résultats par défaut ; le modèle de rentabilité a été testé avec modification d'une entrée. Le calculateur de reporting a été testé avec modification du nombre de clients et entrée invalide ; les résultats se recalculent et la validation affiche l'erreur attendue.

### 1.3 Flux RSS

| Route | Action | État |
|---|---|---|
| `/rss.xml` | Endpoint Astro RSS 2.0 issu des contenus publiés. Test Preview : HTTP 200, XML strictement analysable, racine `rss`, 43 éléments. | Vérifié le 30/12/2026 |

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

## 3.1 État de clôture et limites de preuve (31/12/2026)

- L'audit visuel desktop/mobile est explicitement écarté par le propriétaire du projet et ne constitue pas un critère de blocage.
- La liste complète des 81 URL historiques et l'export du crawl source ne sont pas présents dans ce dépôt. Les inventaires partiels ci-dessus ne peuvent pas être présentés comme une réconciliation exhaustive.
- Les 43 routes de contenu publiées et les 29 routes de téléchargement ont des validations Preview documentées. Ces contrôles ne prouvent pas, à eux seuls, que toutes les anciennes URL, redirections et variantes de chemins sont préservées.
- Les pages institutionnelles et les pages de catégories sont présentes dans l'application, mais leur parité textuelle avec le HTML source original n'est pas démontrée par les contrôles automatisés portant sur les 43 snapshots.
- Les images non approuvées restent volontairement exclues ; aucune validation éditoriale ni licence n'est présumée.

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
- [x] Les 15 routes de téléchargement répondent HTTP 200 ; MIME et Content-Disposition vérifiés ; les 15 tailles en octets correspondent exactement aux fichiers de la branche GitHub.
- [x] Les 5 pages de templates répondent HTTP 200 ; 37 destinations internes uniques extraites des cinq pages répondent toutes HTTP 200. Validation visuelle desktop/mobile encore à faire.
- [x] `/rss.xml` répond HTTP 200 ; XML strict valide (DOMParser sans erreur) et 43 éléments RSS. Comparaison au flux de production encore requise.
- [ ] Les 49 ressources éditoriales ont été mappées ; toutes les ressources réellement utilisées sont disponibles sur Preview. Avancement : 37 images approuvées référencées par les contenus publiés ont été copiées dans le bucket R2 isolé `hdmedia-media-preview` et testées (37/37 HTTP 200, MIME `image/png`, tailles/ETags identiques). Les cinq images en attente et l'image sans revue restent volontairement exclues ; cinq objets média non référencés et un fallback restent à réconcilier.
- [ ] Les pages institutionnelles et archives ont retrouvé leur contenu original.
- [ ] La page d'accueil a été comparée visuellement à la production sur desktop et mobile.
- [x] `npm run check` et `npm run build` réussissent sur le commit `99e5b22` (GitHub Actions, validation réussie).
- [ ] Le crawl final ne révèle aucune route historique cassée.
- [x] Le Worker Preview reste isolé de la production : bindings `ASSETS` et `MEDIA` vers le bucket dédié `hdmedia-media-preview` uniquement ; aucune liaison vers D1 ou R2 de production.
- [x] PR #1 reste ouverte en brouillon et non fusionnée ; aucun déploiement production effectué.

## 6. État

Restauration initiale engagée : 15 fichiers copiés dans le dépôt, cinq pages de templates restaurées, routes de téléchargement, sitemap et RSS ajoutés. Sur le Preview déployé depuis le commit `4f03796`, les cinq templates répondent HTTP 200. Leurs 37 destinations internes uniques testées répondent toutes HTTP 200. Les 15 routes de téléchargement répondent HTTP 200 avec MIME et Content-Disposition attendus ; les tailles reçues correspondent exactement aux tailles des fichiers de la branche GitHub. Les deux calculateurs HTML ont été testés en navigateur : les quatre modèles du calculateur d'opérations affichent leurs résultats par défaut et le calculateur de reporting recalcule correctement après modification d'entrée et rejette une entrée invalide. `/sitemap.xml` répond HTTP 200, est un XML valide et contient 65 URL ; `/rss.xml` est un XML valide avec 43 éléments ; `robots.txt` répond HTTP 200 et autorise le crawl du Preview. Les workflows GitHub de validation et de déploiement Preview ont réussi sur le commit `4f03796`. Restent à faire : comparaison visuelle desktop/mobile, réconciliation exacte des clés R2 sources pour certains fichiers, réconciliation des 12 ressources éditoriales non encore disponibles (six images avec statut de revue bloquant et six objets non référencés/fallback), rétablissement du contenu original des pages institutionnelles et de la homepage (dont le H1), et contrôle de l'ensemble des 81 URL historiques. Les trois couvertures référencées dans les templates (`/editorial/cover-v1/…`) ne sont pas encore restaurées. Les 37 images d'article approuvées sont, elles, disponibles et testées sur Preview. Aucune donnée ni configuration de production n'a été modifiée.
