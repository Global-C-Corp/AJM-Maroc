# Plan — Documents et brochures PDF (pages projet + articles)

Mission : `prompt-claude-code-ajm-brochure-pdf.md` (décision du 13 décembre 2026).
Maquette de référence : `docs/reference/documents-brochures.html` (copiée avec ce plan).
Branche : `feat/documents-pdf`, créée depuis `feat/seo-pages-projet` (a2fa1c0).

> Statut : **plan à valider**. Aucune modification de code avant feu vert.

---

## 0. Prérequis

La mission SEO / pages projet **n'est pas fusionnée** dans `main`. Elle est complète sur
`feat/seo-pages-projet`, qui contient tout ce que le prérequis demande :

- `Projects` étendu ;
- `/projets/[slug]/` ;
- `src/lib/seo/jsonld.ts` (`projectEntity`, `webPage`, `article`, `articleEvent`).

`feat/documents-pdf` part donc de cette branche. Fusionner d'abord `feat/seo-pages-projet`,
puis `feat/documents-pdf`, sinon la PR des documents embarque aussi le diff D-06.

---

## 1. Exploration (réponses au §1)

### 1.1 Versions (`node_modules/.pnpm/*`)

| Paquet                                         | Version                                                     |
| ---------------------------------------------- | ----------------------------------------------------------- |
| Next.js                                        | 16.4.6                                                      |
| React / React DOM                              | 19.2.9                                                      |
| Payload, `@payloadcms/*`                       | 3.95.0                                                      |
| `@payloadcms/storage-vercel-blob`              | 3.95.0                                                      |
| `@payloadcms/plugin-cloud-storage` (transitif) | 3.95.0                                                      |
| `@vercel/blob` (transitif)                     | 2.3.1                                                       |
| Node                                           | 22.23.5 (`engines` : ^22.23.5 \|\| ^24.22.3 \|\| >=26.13.1) |
| Gestionnaire                                   | pnpm 10.28.0                                                |

**`pnpm audit --prod`** : 6 avis, **aucun** sur `payload`, `@payloadcms/storage-vercel-blob`,
`@payloadcms/plugin-cloud-storage` ni `@vercel/blob`.

**CVE-2026-93363** : corrigée en 3.90.0 sur la branche 3.x. Version installée : 3.95.0, donc
corrigée, et **aucune montée de version n'est nécessaire**. La base d'avis GitHub n'est pas
joignable depuis cette session (API limitée au dépôt).

Avis hors périmètre, signalés sans action :

| Paquet         | Gravité         | Correctif | Chemin                           |
| -------------- | --------------- | --------- | -------------------------------- |
| `sharp` 0.35.4 | high            | 0.35.5    | dépendance directe               |
| `happy-dom`    | high ×2         | —         | via `@lexical/headless`          |
| `dompurify`    | moderate + high | —         | via `monaco-editor` (admin)      |
| `esbuild`      | moderate        | —         | via `drizzle-kit` (outil de dev) |

### 1.2 Adaptateur Vercel Blob (`src/payload.config.ts`)

Configuration actuelle :

```ts
vercelBlobStorage({
  enabled: Boolean(process.env.BLOB_READ_WRITE_TOKEN),
  collections: { media: true },
  token: process.env.BLOB_READ_WRITE_TOKEN,
  clientUploads: true,
})
```

- **`clientUploads: true` est déjà actif** (mission précédente).
- Pas de `prefix`.
- `addRandomSuffix` : `false` par défaut.
- `cacheControlMaxAge` : 1 an par défaut.
- `disablePayloadAccessControl` : non défini, donc `false`.
- Limite globale `upload.limits.fileSize` : 25 Mo.

**Calcul du chemin du blob**, lu dans le source installé (`dist/adapter.js`, `generateURL.js`,
`getFile.js`) :

- `buildStoragePathData({ collectionPrefix: prefix, docPrefix: doc.prefix, filename, useCompositePrefixes: false })`
  (`@payloadcms/plugin-cloud-storage/utilities`).
- Résultat : `storageFilePath = posix.join(docPrefix || collectionPrefix, sanitizeFilename(filename))`.
- Sans préfixe, **pathname = nom de fichier du média**.
- URL publique : `https://<storeId>.public.blob.vercel-storage.com/<encodeURIComponent(basename)>`.
- `storeId` est tiré du jeton. `STORAGE_VERCEL_BLOB_BASE_URL` le remplace s'il est défini.
- `getFile` de l'adaptateur fait `head(fileUrl)`, puis `fetch(fileUrl?uploadedAt, { Range })`.

La route utilisera **le même utilitaire** (`buildStoragePathData`), puis `head(pathname, { token })`
de `@vercel/blob` pour obtenir l'URL. Rien n'est codé en dur.

### 1.3 Collection `Media` (`src/collections/Media.ts`)

| Élément          | État actuel                                                                   |
| ---------------- | ----------------------------------------------------------------------------- |
| `mimeTypes`      | jpeg, png, webp, avif, gif, svg, mp4, webm (pas de PDF)                       |
| `alt`            | requis + localisé ; colonne `media_locales.alt varchar NOT NULL`              |
| `caption`        | localisé                                                                      |
| `credit`         | —                                                                             |
| Tailles d'image  | thumbnail 400, card 800, large 1600, og 1200×630                              |
| `beforeValidate` | contrôle SVG + nettoyage du nom de fichier                                    |
| `afterChange`    | traduction + revalidation (media, posts, projects, partners, press, settings) |
| `afterDelete`    | revalidation                                                                  |

**Accès en lecture : `read: anyone` (public).** Tout fichier de la médiathèque, y compris un
PDF joint à un brouillon, est donc joignable via `/api/media/file/<filename>`. Conformément au
§5, **l'accès n'est pas modifié** ; ce point est signalé dans le rapport (§8 ci-dessous).

### 1.4 `Projects` et `Posts`

|                       | `Projects`                                                          | `Posts`                                      |
| --------------------- | ------------------------------------------------------------------- | -------------------------------------------- |
| Brouillons / versions | aucun                                                               | `versions: { maxPerDoc: 25 }`, sans `drafts` |
| « Publié »            | `active = true`                                                     | `status = 'published'`                       |
| Onglets               | Identité · Faits · Contenu · Preuves · Relations · SEO · Validation | Contenu · Classement · …                     |
| Accès public          | `activeOrAuthenticated`                                             | `publishedOrAuthenticated`                   |

- **Localisation** : fr (défaut), en, ar, he ; `fallback: true` ; les publications sont lues
  sans repli.
- **Traduction automatique** : `src/lib/translation/fields.ts` liste les chemins traduits.
  Le type `arrayText` gère les tableaux non localisés à sous-champs localisés : on l'utilisera
  pour `attachments.title` et `attachments.description`.

### 1.5 Gabarits

**Page projet** (`src/app/(frontend)/[locale]/projets/[slug]/page.tsx`), dans l'ordre :

1. `ProjectHero` (faits du bandeau)
2. Grille : corps `RichContent` + `SourcesList` ; à droite (ou en flux sous 980 px) :
   - `ProjectFactSheet`
   - `NextEditionBox`
   - `LanguageAvailability`
3. `MilestonesTimeline` (`section`, fond `bg-bg-subtle`)
4. `KeyFigures`
5. `ProjectPosts`
6. `PressAndPartners`
7. `ProjectCta`
8. `UpdatedLine`

**Page article** (`src/app/(frontend)/[locale]/actualites/[slug]/page.tsx`) : pas de composant
`ArticleHeader` séparé. Le `header.on-brand` est écrit en JSX dans la page et contient :

- le fil d'Ariane ;
- la puce projet ;
- le `h1` ;
- la `dl` de méta (dates, lieu, publication) ;
- « Aussi disponible en » ;
- l'avis de traduction automatique.

Suivent :

- l'image principale qui chevauche le bandeau ;
- la grille : chapô, `RichContent`, `Gallery`, `Attribution` ; à droite `ArticleBrief` et
  `ArticleLanguages` ;
- `RelatedPosts`.

L'encadré projet est dans `ArticleBrief` (`src/components/article/ArticleBrief.tsx`).

### 1.6 Proxy (`src/proxy.ts`)

Le `matcher` exclut `api|admin|_next|_vercel|favicon.ico|sitemap.xml|robots.txt|og-default.png`
et les extensions images, polices, CSS, JS et vidéos, **mais pas `.pdf`**.

Aujourd'hui, `/documents/x.pdf` passerait donc par le proxy :

- réécriture vers `/[locale]/documents/x.pdf` ;
- redirection de barre finale.

**Correction** : exclure `documents/` dans le matcher.

### 1.7 `next.config.ts`

| Réglage                             | Valeur                                                                                                                  |
| ----------------------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| `trailingSlash`                     | non défini, et `skipTrailingSlashRedirect: true` (la barre finale est gérée par le proxy, sur le site public seulement) |
| `rewrites()` / `redirects()`        | aucun                                                                                                                   |
| `headers()`, `/:path*`              | `nosniff`, Referrer-Policy, `X-Frame-Options: SAMEORIGIN`, Permissions-Policy, HSTS                                     |
| `headers()`, `/((?!admin\|api).*)`  | CSP publique (`object-src 'none'`…)                                                                                     |
| `headers()`, `/(admin\|api)/:path*` | `X-Robots-Tag: noindex, nofollow`                                                                                       |

### 1.8 Cache et revalidation

- **Données** : `unstable_cache` avec tags (`posts`, `projects`, `media`, …), dans
  `src/lib/data/queries.ts`, clé `CACHE_VERSION = 'd06-3'`.
- **Invalidation** : `revalidateTag(tag, { expire: 0 })` dans les `afterChange` / `afterDelete`
  (`src/hooks/revalidate.ts`), avec garde `context.skipRevalidate`.
- `Media.afterChange` invalide déjà `posts` et `projects` : toute page qui joint un PDF est donc
  recalculée. Pas de revalidation par chemin (`revalidatePath`) dans le dépôt.
- `getProjectBySlug` et `getPostBySlug` lisent en `depth: 2` : `attachments.file` sera peuplé.

### 1.9 JSON-LD (`src/lib/seo/jsonld.ts`, `src/lib/seo/ids.ts`)

- **Builders** : `graph`, `organization`, `website`, `breadcrumb`, `itemList`, `webPage`,
  `projectEntity` (Event / Course / CreativeWorkSeries / Project…), `article`, `articleEvent`,
  `publicPostUrl`, `day`.
- **Identifiants** : `ORG_ID()` = `${site}/#organization` ; `projectId(slug)` = URL FR du projet
  - `#projet`.
- **URL du site** : `getSiteUrl()` (`src/lib/site-url.ts`) ; pas de constante `SITE_URL` figée.
- Les sous-événements utilisent `partialIsoDate` (`src/lib/format.ts`).

### 1.10 Tests

| Type        | Outil                                      | Emplacement                                        |
| ----------- | ------------------------------------------ | -------------------------------------------------- |
| Unitaires   | Vitest 4.0.18                              | `tests/unit`, 16 fichiers                          |
| Intégration | Vitest                                     | `tests/int`, base Postgres locale, `pnpm test:int` |
| E2E         | Playwright 1.63.0 + `@axe-core/playwright` | `tests/e2e`                                        |

- Aucune bibliothèque PDF n'est installée (`pdf-lib` et `pdfjs-dist` absents).
- **Maquette** : `docs/reference/` contenait seulement `projet-jewish-days.html`.
  `documents-brochures.html` y est ajoutée avec ce plan (copie du fichier fourni).

---

## 2. Écarts et décisions proposées

| #   | Point                                                                                                                                                            | Décision proposée                                                                                                                                                                                                                                                                                                                 |
| --- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| E1  | Mode sombre dans la mission : focus jaune en sombre, « surface du thème → sombre » ; `light-dark()` dans la maquette (`.hdoc`, admin) ; test e2e « mode sombre » | **Non fait** : CLAUDE.md impose le thème clair uniquement, sans `light-dark()`. Focus de la carte = `--color-focus` (Blue Ribbon 950). Écart noté dans le rapport.                                                                                                                                                                |
| E2  | Pas de `ArticleHeader`, `ArticleContent` ou `ProjectBody` séparés                                                                                                | Extraire `ArticleHeader` du JSX de la page **seulement si** la grille à 2 colonnes l'exige (sans changer le rendu). Section documents projet insérée entre la grille corps/fiche et `MilestonesTimeline`.                                                                                                                         |
| E3  | `alt` requis + `NOT NULL` en base                                                                                                                                | Validation conditionnelle (requis si image) + champ masqué pour un PDF. La migration retire `NOT NULL` de `media_locales.alt`. **Pas de changement de localisation, aucune perte de données.**                                                                                                                                    |
| E4  | `@vercel/blob` et `@payloadcms/plugin-cloud-storage` seulement transitifs                                                                                        | Les ajouter en dépendances directes, **à la version déjà installée** (2.3.1 et 3.95.0), pour les importer dans la route. Aucune montée.                                                                                                                                                                                           |
| E5  | Stockage local sans jeton Blob (dev, tests) : l'adaptateur est alors désactivé, fichiers sur disque                                                              | La route lit via `src/lib/documents/storage.ts` : Blob si `BLOB_READ_WRITE_TOKEN` (même condition que le plugin), sinon flux du fichier local (`fs.createReadStream` avec plage). La branche locale sert aux tests et au dev ; Vercel a toujours le jeton.                                                                        |
| E6  | CSP publique (`object-src 'none'`) appliquée à `/documents/*`                                                                                                    | Exclure `documents` de la source CSP publique dans `next.config.ts` : la visionneuse PDF de Chromium peut être bloquée par cette CSP. En-têtes de sécurité communs conservés. Seule modification de `next.config`.                                                                                                                |
| E7  | Rate limiting (CLAUDE.md, règle 16)                                                                                                                              | Pas de limitation en base sur `/documents/` : elle ajouterait une écriture en base à chaque téléchargement. La route est en lecture seule, met en cache la recherche (`unstable_cache`) et sert un `s-maxage` CDN d'1 h. Protection anti-abus = cache CDN + pare-feu Vercel / Cloudflare (hors dépôt). À confirmer (question Q2). |
| E8  | `/documents/x.pdf/` (barre finale)                                                                                                                               | `308` vers `/documents/x.pdf` (forme canonique unique). Sans barre : `200` direct.                                                                                                                                                                                                                                                |
| E9  | « Utilisé dans »                                                                                                                                                 | Essai d'abord du `join` polymorphe `on: 'attachments.file'`. Le source Payload 3.95 accepte un chemin dans un tableau (`getFieldByPath` traverse `flattenedFields`) ; la requête Postgres reste à prouver en test d'intégration. Échec → champ UI serveur. Décision consignée dans le rapport.                                    |
| E10 | Seuil « Voir les {n} documents »                                                                                                                                 | Repris tel quel de la mission (≥ 2 documents).                                                                                                                                                                                                                                                                                    |
| E11 | Vignette : image dans `media` avec `alt` FR « Page de couverture : {publicFilename} »                                                                            | Ce texte sera traduit par le job de traduction comme tout `alt`. Vignette affichée en `alt=""` / `aria-hidden` sur le site.                                                                                                                                                                                                       |
| E12 | `previousPublicFilenames` = tableau `{ name }`                                                                                                                   | Respecté (table `media_previous_public_filenames`). Lecture seule en admin.                                                                                                                                                                                                                                                       |

---

## 3. Questions (réponse souhaitée avant ou pendant la phase concernée)

- **Q1** — Mode sombre (E1) : je confirme l'application de CLAUDE.md (thème clair seul) ?
- **Q2** — Rate limiting de `/documents/` (E7) : OK pour s'appuyer sur le cache CDN et le
  pare-feu, sans compteur en base ?
- **Q3** — Nouvelles dépendances :

  | Paquet                             | Type                        | Licence    | Version             | Usage            |
  | ---------------------------------- | --------------------------- | ---------- | ------------------- | ---------------- |
  | `pdfjs-dist`                       | dépendance, admin seulement | Apache-2.0 | dernière stable 5.x | vignette         |
  | `pdf-lib`                          | `devDependencies`           | MIT        | dernière stable     | fixtures de test |
  | `@vercel/blob`                     | directe                     | —          | 2.3.1               | route            |
  | `@payloadcms/plugin-cloud-storage` | directe                     | —          | 3.95.0              | calcul du chemin |

  OK ?

---

## 4. Phases

Une tâche par phase et sous-étape, une seule en cours. Après chaque phase :

- typecheck, lint, tests unitaires, intégration, `next build` ;
- commit, puis push sur `feat/documents-pdf`.

### Phase 1 — Modèle de données (`feat(media): …`, `feat(documents): …`)

**1a. Médiathèque**

- `Media` : `application/pdf` dans `mimeTypes`.
- `beforeValidate` : refus au-delà de 25 Mo avec le message exact « Ce PDF dépasse 25 Mo.
  Compressez-le avant de l'importer. » (contrôle sur `req.file.size` et `data.filesize`, ce
  dernier pour les imports directs).
- `alt` requis si image seulement, masqué pour un PDF.
- Champs PDF, visibles seulement si `mimeType === 'application/pdf'` :
  - `publicFilename` : unique, motif, 80 caractères, avertissement sans année ;
  - `previousPublicFilenames` ;
  - `searchVisibility` ;
  - `canonicalPage` : polymorphe `projects` | `posts`, requis si `canonical-to-page` ;
  - `thumbnail` : upload images ;
  - « Utilisé dans » (E9).
- `src/lib/documents/filename.ts`, fonctions pures :
  - `PUBLIC_FILENAME_PATTERN` ;
  - `toPublicFilename(original, taken)` ;
  - `isValidPublicFilename`.
- Hooks `Media` :
  - préremplissage `publicFilename` + suffixe `-2`, `-3` ;
  - historique des noms + message admin, si le PDF est joint à une page publiée ;
  - `beforeDelete` : refus si joint, avec la liste des pages ;
  - `afterDelete` : suppression de la vignette générée si plus utilisée.
- `defaultColumns` : `filename`, `publicFilename`, `mimeType`, `filesize`, usages.

**1b. Champ partagé**

- `src/fields/attachments.ts` : `attachments({ linkPost })` avec les sous-champs du §4.2.
- Validation serveur :
  - PDF seulement ;
  - pas de doublon ;
  - max 12 sur un projet, 5 sur un article ;
  - `relatedPost` doit appartenir au projet.
- Admin :
  - `RowLabel` (`src/components/admin/AttachmentRowLabel.tsx`, client : exigé par Payload) ;
  - champ UI « Avant de joindre un PDF » (composant serveur, 5 points statiques) ;
  - description « Le plus récent en premier. Glissez pour réordonner. ».
- Onglet **Documents** :
  - `Projects` : après « Contenu », avant « Preuves » ;
  - `Posts` : après « Contenu ».
- Traduction : `attachments` ajouté en `arrayText` (`title`, `description`) pour `posts` et
  `projects` dans `src/lib/translation/fields.ts`. La garde « pas de relance sur écriture de
  traduction » est inchangée.

**1c. Revalidation**

- `Media.afterChange` invalide déjà `posts` et `projects`.
- Ajout du tag `documents` pour la recherche de la route.
- L'invalidation n'est faite que si `publicFilename`, fichier, taille, `thumbnail` ou
  `searchVisibility` changent sur un PDF ; sinon comportement actuel.

**1d. Vignette**

- `src/components/admin/PdfThumbnailField.tsx`, client, chargé seulement par l'admin
  (`import()` dynamique de `pdfjs-dist`, `GlobalWorkerOptions.workerSrc` via
  `new URL('pdfjs-dist/build/pdf.worker.min.mjs', import.meta.url)`).
- Rendu de la page 1 sur un canvas de 480 px de large, export WebP 0,82 (repli JPEG).
- `POST /api/media` (session admin), puis lien vers `thumbnail`.
- Lancement automatique si `thumbnail` est vide ; bouton « Générer la vignette depuis la page 1 ».
- En cas d'échec : message, sans blocage de l'enregistrement.

**1e. Migration**

- `pnpm migrate:create documents_pdf`.
- Contenu attendu :
  - enums `enum_media_search_visibility`, `enum_*_attachments_document_type`,
    `enum_*_attachments_language` ;
  - colonnes `media.public_filename` (unique), `search_visibility`, `thumbnail_id` ;
  - relations polymorphes `canonicalPage` dans `media_rels` ;
  - tables `media_previous_public_filenames`, `projects_attachments`,
    `projects_attachments_locales`, `posts_attachments`, `posts_attachments_locales`,
    `_posts_v_version_attachments` (+ `_locales`) ;
  - `DROP NOT NULL` sur `media_locales.alt`.
- Appliquée **en base locale uniquement**. Jamais sur prod.

**Vérification de phase** : `pnpm generate:types`, `generate:importmap`, tests d'intégration.

- Création d'un PDF fixture :
  - nom pré-rempli ;
  - doublon `-2` ;
  - refus d'un fichier de plus de 25 Mo ;
  - refus de suppression d'un PDF joint ;
  - `join` (ou champ UI).
- Validations `attachments`.

### Phase 2 — Route `/documents/[filename]` (`feat(documents): …`)

**Fichiers**

- `src/app/(frontend)/documents/[filename]/route.ts` : `runtime = 'nodejs'`, `GET` + `HEAD`.
- `src/lib/documents/lookup.ts` :
  - recherche en cache : `unstable_cache`, tags `media`, `projects`, `posts`, `documents` ;
  - lecture `overrideAccess` avec `select` explicite ;
  - renvoie `{ media, status: 'ok' | 'moved' | 'missing' }`.
- `src/lib/documents/storage.ts` :
  - Blob : `buildStoragePathData`, puis `head`, puis `fetch` avec `Range` ;
  - local : E5.

**Algorithme**

1. Motif invalide → 404, sans requête en base.
2. Recherche par `publicFilename`. Ancien nom → 301. Sinon → 404.
3. Pas un PDF → 404.
4. Joint à aucune page publiée (projet `active` ou article `published`) → 404.
5. Flux du corps, jamais tamponné en mémoire. `Range` transmis ; si le blob répond 206, la route
   répond 206 avec `Content-Range`. `416` relayé.

**En-têtes** : ceux du §5.

- ETag = `etag` du blob (ou taille + `updatedAt` en local).
- `If-None-Match` → 304.
- `HEAD` = métadonnées sans `fetch` du corps.

**Intégration**

- `proxy.ts` : `documents/` exclu du matcher, plus un test dans `tests/unit/proxy.test.ts`.
- `next.config.ts` : CSP publique sans `documents` (E6).
- `robots` : inchangé (`/documents/` autorisé), plus un test.
- `/documents/x.pdf/` → 308 (E8).

**Helper** : `documentUrl(publicFilename)` dans `src/lib/seo/ids.ts` (`${getSiteUrl()}/documents/…`),
plus `documentPath()` relatif pour les liens.

### Phase 3 — Composants et gabarits (`feat(documents): …`)

**Données** (`src/lib/documents/`) :

- `getProjectDocuments`, `getPostDocuments` (union + dédoublonnage + tri langue de page) ;
- `toDocumentView` ;
- avertissement serveur si un média n'est pas un PDF ou n'a pas de nom public.
- Lien « Lié à » : seulement vers un article publié et disponible dans la langue de la page.

**Format** (`format.ts`) :

- `formatFileSize` : `Intl` unit ;
- `documentLanguageLabel` : réutilise `languageName` + majuscule ;
- `formatDocumentMonth` : réutilise `formatMonth` + majuscule.

**Composants** (serveur, Tailwind, propriétés logiques), dans `src/components/documents/` :

- `DocumentCover` :
  - A4 décoratif, `aria-hidden` ;
  - bande zellige de `ZelligeDefs` / `zelligeAt` selon `documentType` ;
  - année en Zilla Slab, coin replié, « PDF ».
- `DocumentCard` : 3 colonnes / 2 sur mobile, bouton ≥ 44 px, `data-doc-*`.
- `DocumentList` : `full` | `compact`, `headingLevel`, regroupement par année au-delà de 6.
- `HeroDocumentCard` : `aside`, vignette `next/image` à dimensions fixes ou `DocumentCover`,
  lien vignette `tabIndex={-1}` + `aria-hidden`.

**Page projet**

- `section#documents` (bande `bg-bg-subtle`, `scroll-mt-6`) entre la grille corps/fiche et
  `MilestonesTimeline`.
- Fait « {n} documents PDF » dans `ProjectHero`.
- Ligne « Documents » dans `ProjectFactSheet`.
- Lien « {Type} (PDF, {taille}) » sur l'étape de `MilestonesTimeline` dont l'article =
  `relatedPost`.

**Article**

- Bandeau en 2 colonnes dès 1000 px (`HeroDocumentCard` à droite, 400 px, aligné en bas).
- Avec 2 documents ou plus : « Voir les {n} documents » + `section#documents-joints` (variante
  `compact`) après le contenu, avant `RelatedPosts`.
- `ArticleBrief` : « Tous les documents du projet » si la page projet est publiée et a au moins
  un document.

**i18n** : clés `documents.*` et `documentTypes.*` en FR et EN (textes du §6.5), mêmes clés
présentes en AR et HE (valeurs EN en attente de traduction, comme les clés existantes). Pluriels
via `Intl.PluralRules`.

**Requêtes** : `getProjectBySlug` et `getPostBySlug` existent déjà (depth 2). Ajout d'une requête
en cache des pièces jointes du projet pour l'article (projet publié + `relatedPost`) ; bump de
`CACHE_VERSION` → `d07-1`.

### Phase 4 — SEO (`feat(seo): …`)

- `digitalDocument(doc, project, locale)` dans `jsonld.ts`.
- `projectEntity` reçoit `subjectOf`.
- Nœuds ajoutés au `@graph` du projet et de l'article.
- Sur l'article : `subjectOf` sur `articleEvent` s'il existe, rien sur `Article`.
- Documents `noindex` exclus.
- Sitemap, `llms.txt` et métadonnées inchangés.

### Phase 5 — Tests (`test(documents): …`)

**Fixtures** : générées par `pdf-lib` dans `tests/helpers/pdf.ts`, environ 50 Ko et 6 Mo.
Base de test locale uniquement.

| Type                | Contenu                                                                                                                                                                                                                 |
| ------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Unitaires           | `toPublicFilename`, motif, `formatFileSize` (espaces normalisés), `getPostDocuments`, `digitalDocument`, proxy, robots                                                                                                  |
| Intégration (route) | les 8 cas du §8.3, avec la branche de stockage locale                                                                                                                                                                   |
| E2E + axe           | §8.4 : projet 2 documents / 0 document, article lié / 3 documents / sans vignette, CLS du bandeau, JSON-LD, admin (suppression refusée, « Utilisé dans », vignette générée), largeurs 320 / 390 / 900 / 1440, `dir=rtl` |

Le seed e2e des fixtures est écrit dans un script de test (`tests/e2e/fixtures/documents.ts`),
jamais dans `scripts/seed*.ts`.

**Preview Vercel (§8.5)** : **impossible depuis cette session**, faute d'accès Vercel (jeton
refusé). Les cas restent à faire à la main :

- import de PDF de 6 Mo et 20 Mo ;
- téléchargement complet ;
- remplacement du fichier.

Je fournis la liste des vérifications dans le rapport.

### Fin — revue indépendante + rapport §10

1. Sous-agent de revue sur le diff complet `feat/seo-pages-projet..feat/documents-pdf`.
2. Corrections.
3. Mise à jour de `docs/IMPLEMENTATION_NOTES.md`.
4. Rapport §10 dans le chat.

---

## 5. Hors périmètre (rappel §9)

- Aucun PDF, titre, taille ou date réel inventé.
- Aucun lien Blob ni `/api/media/file/…`.
- Pas de `disablePayloadAccessControl` ni `addRandomSuffix`.
- Pas de `arrayBuffer()` dans la route.
- Pas de vignette côté serveur, pas de `pdfjs-dist` public.
- Pas de `target="_blank"` ni `download`.
- Pas de PDF dans le sitemap ni `llms.txt`.
- Pas de changement de l'accès `Media`, de Vercel ou de Cloudflare.
