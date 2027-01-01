# Phase 6.4 — Validation du contrat CI et du correctif runtime (diff complet + résultats)

**Complément de :** `phase6.4-cloudflare-contracts-report.md` · **Date :** 2027-01-01 · **Branche :** `feat/astro7-phase4-integration` @ `44b64678d41bc42bb088b75a87de43db8c4ac746`
**Rien de ce qui suit n'est appliqué à la branche** — le correctif (§1) et la suite CI (§2) attendent une approbation explicite. Les exécutions ont été faites sur une **copie de test** (`/tmp/fixtest`), sans aucun déploiement ni écriture Cloudflare.

---

## 1. Diff complet du correctif runtime (`fix-proposal.diff`) — 6 fichiers, +23/−37

Cause racine : `Astro.locals.runtime.env` **a été supprimé en Astro v6** (getter qui lève sous Astro 7.4.14 + adapter 14.4.11) → 10 routes en 500 au runtime. Migration officielle prescrite par le message d'erreur de l'adapter : `import { env } from "cloudflare:workers"`.

```diff
diff --git a/src/lib/newsletter.ts b/src/lib/newsletter.ts
@@ -1,3 +1,5 @@
+import { env } from "cloudflare:workers";
+
 export interface D1Result { success: boolean; meta?: { changes?: number }; }
 export interface D1Statement {
   bind(...values: unknown[]): D1Statement;
@@ -33,8 +35,8 @@ export async function hashToken(token: string) {
-export function getNewsletterEnv(locals: unknown): NewsletterEnv {
-  return (locals as { runtime?: { env?: NewsletterEnv } })?.runtime?.env ?? {};
+export function getNewsletterEnv(_locals: unknown): NewsletterEnv {
+  return env as unknown as NewsletterEnv;
 }

diff --git a/src/pages/api/contact.ts b/src/pages/api/contact.ts
@@ -1,4 +1,5 @@
 import type { APIRoute } from "astro";
+import { env } from "cloudflare:workers";
 import { normalizeContactInput } from "../../lib/contact-validation.mjs";
@@ -23,8 +24,8 @@
-function getEnv(locals: unknown): ContactEnv {
-  return (locals as { runtime?: { env?: ContactEnv } })?.runtime?.env ?? {};
+function getEnv(_locals: unknown): ContactEnv {
+  return env as unknown as ContactEnv;
 }

diff --git a/src/pages/contact.astro b/src/pages/contact.astro
@@ -1,17 +1,7 @@
 import StaticPage from "../components/StaticPage.astro";
+import { env as runtimeEnv } from "cloudflare:workers";
-
-const runtimeEnv = (Astro.locals as unknown as {
-  runtime?: { env?: {
-    CONTACT_ENABLED?: string;
-    CONTACT_TO_EMAIL?: string;
-    RESEND_FROM_EMAIL?: string;
-    RESEND_API_KEY?: string;
-    TURNSTILE_SITE_KEY?: string;
-    TURNSTILE_SECRET_KEY?: string;
-    LEAD_LIMITER?: unknown;
-  } };
-}).runtime?.env;
 const contactEnabled = runtimeEnv?.CONTACT_ENABLED === "true" &&

diff --git a/src/pages/downloads/[slug].ts b/src/pages/downloads/[slug].ts
@@ -1,4 +1,5 @@
 import type { APIRoute } from "astro";
+import { env } from "cloudflare:workers";
@@ -45,13 +46,13 @@
-export const GET: APIRoute = async ({ params, locals }) => {
+export const GET: APIRoute = async ({ params }) => {
   const slug = params.slug as DownloadSlug | undefined;
   const resource = slug ? downloads[slug] : undefined;
   if (!resource) return new Response("Not found", { status: 404 });
-  const runtime = (locals as unknown as { runtime?: { env?: RuntimeEnv } }).runtime;
+  const runtime = { env: env as unknown as RuntimeEnv };
   const media = runtime?.env?.MEDIA;

diff --git a/src/pages/media/[...path].ts b/src/pages/media/[...path].ts
@@ -1,11 +1,12 @@
 import type { APIRoute } from "astro";
+import { env } from "cloudflare:workers";
 import { getApprovedEditorialMediaEntries } from "../../lib/media";
-export const GET: APIRoute = async ({ params, locals }) => {
+export const GET: APIRoute = async ({ params }) => {
@@ -17,19 +18,15 @@
-  const runtime = (locals as unknown as {
-    runtime?: {
-      env?: {
-        MEDIA?: {
-          get: (key: string) => Promise<{
-            body: ReadableStream<Uint8Array>;
-            httpMetadata?: { contentType?: string };
-            httpEtag?: string;
-          } | null>;
-        };
-      };
+  const runtime = { env: env as unknown as {
+    MEDIA?: {
+      get: (key: string) => Promise<{
+        body: ReadableStream<Uint8Array>;
+        httpMetadata?: { contentType?: string };
+        httpEtag?: string;
+      } | null>;
     };
-  }).runtime;
+  } };

diff --git a/src/pages/newsletter.astro b/src/pages/newsletter.astro
@@ -1,12 +1,7 @@
 import StaticPage from "../components/StaticPage.astro";
-const runtimeEnv = (Astro.locals as unknown as { runtime?: { env?: {
-  NEWSLETTER_ENABLED?: string;
-  NEWSLETTER_DB?: unknown;
-  NEWSLETTER_LIMITER?: unknown;
-  RESEND_API_KEY?: string;
-  RESEND_FROM_EMAIL?: string;
-} } }).runtime?.env;
+import { env as runtimeEnv } from "cloudflare:workers";
+
 const newsletterEnabled = runtimeEnv?.NEWSLETTER_ENABLED === "true" &&

+ NOUVEAU FICHIER — src/cloudflare-env.d.ts :
// Ambient type declaration for the Cloudflare Workers module env import.
declare module "cloudflare:workers" {
  export const env: Record<string, unknown>;
}
```

**Propriétés du correctif** : aucune logique fail-closed modifiée (gates inchangées) ; aucun SQL/email touché ; signatures conservées (`_locals` ignoré, sites d'appel inchangés) ; assertion source `release-gate.test.mjs` intacte (tests relus en texte).

## 2. Diff de la suite CI par contrat — `scripts/verify-preview-contracts.mjs` (nouveau fichier)

Implémentation complète validée localement (copie d'exécution : `/tmp/verify-preview-contracts.mjs`). Couverture (12 domaines) : homepage + métadonnées (contrat candidat : titre exact, eyebrow `THE AGENCY FIELD GUIDE`, liens `RSS feed`, interdit `Explore the newsletter`) · header/footer (via home) · institutionnelles (contact fail-closed attendu, start-here, about, editorial-policy, how-we-test, disclosures) · contact (affichage fail-closed + mailto) · newsletter **comportementale** (copy candidate + aucun `<form` rendu + aucun self-link CTA quand désactivée) · privacy + cookies (sections candidates ; **assertion « Resend » volontairement omise — D7 PENDING_USER_DECISION**) · sitemap/robots (robots.txt assertion **scoped au hostname `.workers.dev`**, skippée sinon) · canonicals (66 destinations sitemap → 200 + `canonical == URL production` + `noindex`) · redirects 301 (`/favicon.ico`→`/favicon.svg`, `/feed/`→`/rss.xml`) · endpoints API **par contrat** (contact GET 405 JSON / POST 400|503 JSON ; partnerships 410 JSON ; subscribe GET 405 JSON / POST **503 JSON** ; confirm GET+POST **503 HTML** ; unsubscribe GET+POST **503 HTML** — 404/405/410/503 strictement distingués) · security headers (bloc historique verbatim : CSP complète, HSTS, nosniff, DENY, Referrer, Permissions, script-src sans unsafe-inline, frame-src challenges) sur `/`, `/start-here/`, `/search/`, `/search.js`, `/downloads/agency-operations-toolkit-v2/` · anti-indexation Preview (noindex sur destinations + robots Disallow sans sitemap production).

Intégration workflow proposée (Option B uniquement) : remplacer l'étape `Verify public functionality and retired endpoints` par `node scripts/verify-preview-contracts.mjs` — **aucune autre modification du workflow**.

## 3. Méthode de test locale (non destructive)

`npx wrangler dev --config dist/server/wrangler.json --port 8787/8788 --persist-to /tmp/wrangler-state*` (workerd local, **bindings D1/R2 locaux vides**, flags `CONTACT_ENABLED=false` / `NEWSLETTER_ENABLED=false`, **aucun secret**, aucun credential Cloudflare, aucun déploiement). Cibles : candidat `44b6467` tel quel (port 8787), puis candidat corrigé (port 8788, 3 itérations de build). Suite : `PREVIEW_URL=http://127.0.0.1:8788 node /tmp/verify-preview-contracts.mjs` ; script historique : idem.

## 4. Résultats

### 4.1 Avant correctif — candidat tel que commité (10 routes en 500)

`Error: Astro.locals.runtime.env has been removed in Astro v6. Use 'import { env } from "cloudflare:workers"' instead.` (entry.mjs:6022) sur : `/contact/`, `/newsletter/`, POST `/api/contact`, POST `/api/newsletter/subscribe`, GET+POST `/api/newsletter/confirm`, GET+POST `/api/newsletter/unsubscribe`, GET `/downloads/[slug]`, GET `/media/...` (clé approuvée). Conformes sans env : robots.txt 200, GET subscribe 405, partnerships 410, feed 301, privacy 200, toutes les pages statiques 200.

### 4.2 Après correctif — statiques, tests et runtime

- `astro check` **0/0/0** · `npm test` **26/26** (0 ignoré) · build **Complete** (56 pages).
- **Suite contractuelle finale : 0×500** ; échecs résiduels = **2 artefacts d'environnement local documentés** : ① HSTS absent sur `/start-here/` en **http** — le middleware n'ajoute HSTS qu'en `https:` (déterministe ; présent sur le preview réel en https) ; ② `/downloads/…` → **404** car **R2 local vide** (les objets existent en R2 réel). robots.txt : skippé (hostname non-workers.dev, assertion scoped).
- Runtime mesuré après fix : `/contact/` **200** + fail-closed (« Contact form temporarily unavailable » + mailto) · `/newsletter/` **200** sans `<form` · POST contact **503 JSON** · POST subscribe **503 JSON** · confirm/unsubscribe **503 HTML** · partnerships **410** · retirés **404** · redirects **301** · SSR `noindex, nofollow` (build `PUBLIC_ROBOTS`) · canonicals → production.
- **Script historique vs candidat corrigé : exactement les 10 divergences prédites** (2 home, 2 newsletter, 2 privacy + interdits `Resend`/`24 hours`, robots artefact http-host, statuts 405/503 vs 410) — aucune 500 ; échec fermé conservé.

### 4.3 Preuves archivées

`docs/release/astro7-migration/evidence/phase6.4-{suite-contractuelle-final,script-historique-final,suite-avant-rebuild-publicrobots}.txt` (copié depuis /tmp, persistant).

## 5. Leçons enregistrées pour le gate pré-deploy

1. **Seule l'exécution du worker détecte les régressions runtime** (`astro check` aveugle au cast `unknown`, tests unitaires mockés) → la suite contractuelle contre `wrangler dev` devient une étape obligatoire **avant** toute publication.
2. `cp -al` + édition in-place partagent les inodes → toute copie de test doit être une vraie copie (l'incident a été détecté et corrigé ; arbre final propre, 0 modification, HEAD `44b6467` intact).
3. Les artefacts locaux identifiés (HSTS/http, R2 vide, robots/hostname) ne doivent jamais être « corrigés » en affaiblissant les assertions — les assertions restent scoped et conditionnées par la géométrie réelle du déploiement (https, hostname, R2 peuplé).

## 6. Chemin d'application (après approbation — NON exécuté)

1. Approbation explicite du correctif (7 fichiers) et de la suite (1 fichier + 1 étape workflow Option B).
2. Commits sur la branche (fix + suite) → **nouveaux SHAs** ; revalidation intégrale : `npm ci`, `npm audit` (0 attendu), tests 26/26 + 6/6, check 0/0/0, build, **suite contractuelle wrangler dev** (attendu 0 failure en https-scoped assertions).
3. Push GitHub → CI `validate.yml` verte sur le HEAD exact.
4. Preuves Cloudflare (runbook 6.3 §7) → ré-évaluation du gate vers CONDITIONAL puis YES.
