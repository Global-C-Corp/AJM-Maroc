# Plan — Pages projet + fondations SEO / AEO / GEO (décision D-06)

Statut : **en attente de validation**. Aucun code modifié avant feu vert.
Branche : `feat/seo-pages-projet`, créée depuis `origin/main` (579d265, refonte incluse).

---

## 1. Exploration (réponses au §1 de la mission)

### 1.1 Versions réelles (`node_modules/*/package.json`)

| Paquet                                                                                | Version                                                          |
| ------------------------------------------------------------------------------------- | ---------------------------------------------------------------- |
| next                                                                                  | 16.4.6 (middleware = `src/proxy.ts`, pas de `middleware.ts`)     |
| payload, @payloadcms/* (db-postgres, richtext-lexical, next, ui, storage-vercel-blob) | 3.95.0 (≥ 3.73 exigé par Next 16 : OK)                           |
| react / react-dom                                                                     | 19.2.9                                                           |
| tailwindcss                                                                           | 4.3.5                                                            |
| @base-ui/react                                                                        | 1.9.0                                                            |
| typescript                                                                            | 5.7.3                                                            |
| vitest                                                                                | 4.0.18                                                           |
| @playwright/test                                                                      | 1.63.0                                                           |
| @axe-core/playwright                                                                  | **absent** (à ajouter en devDependency, version stable courante) |
| Node / gestionnaire                                                                   | Node 22.23.5, pnpm 10.28.0 (`pnpm-lock.yaml`)                    |

Aucune montée de version majeure n’est prévue.

### 1.2 App Router et locales

- Groupes : `src/app/(frontend)` et `src/app/(payload)`. Layout racine du site :
  `src/app/(frontend)/[locale]/layout.tsx` (pose `<html lang dir>`, `getDirection(locale)`).
- `DirectionProvider` Base UI déjà en place : `src/components/layout/Providers.tsx`.
- Segment interne `[locale]` toujours présent ; le proxy (`src/proxy.ts`) réécrit les URL publiques :
  FR sans préfixe, `/en/…`, `/ar/…`, `/he/…` ; `/fr/*` → 308 ; **barre finale → 308 vers l’URL sans
  barre** (voir décision D3) ; `/en/news/*` → dossier interne `actualites` ; segments inconnus → 404.
- Helpers : `src/lib/i18n/config.ts` (locales fr/en/ar/he, toutes actives), `src/lib/i18n/routes.ts`
  (`homePath`, `newsPath`, `postPath`, `toInternalPath` ; **pas de `projectPath`**).
- Pages actuelles : `/`, `/actualites`, `/actualites/[slug]`, `[...rest]` (404), `llms.txt`,
  `not-found`, `error` ; hors groupe : `src/app/sitemap.ts`, `src/app/robots.ts`, `src/app/api/contact`.

### 1.3 Collections Payload (`src/payload.config.ts`, localisation fr/en/ar/he, `fallback: true`)

- **Projects** (`src/collections/Projects.ts`) : `name` (localisé, requis), `slug` (non localisé,
  unique), `shortName`, `description` (localisé, requis — texte 09_CONTENT), `logo`, `icon`, `order`,
  `active`, champs de traduction. Pas de contenu riche, SEO ni faits.
- **Posts** (`src/collections/Posts.ts`) : `title`/`excerpt` (max 400)/`richContent` localisés,
  `featuredMedia`, `gallery`, `project` (relation **non requise**), `actionType`, `location` (non
  localisé), `eventStart`, `eventEnd`, `relatedPosts`, `publisher`, `author` (**texte libre**),
  `contributors[]`, `partners`, `credits`, `seo { metaTitle, metaDescription, noIndex }`,
  `openGraph`, `slug`, `status` (draft/published), `publishedAt`, champs de traduction.
- **Users** : `name` seulement (pas de rôles).
- **PressMedia** (`press-media`) : `name`, `logo`, `url`, `articleTitle`, `publicationDate`,
  `mediaType`, `order`, `active` (rien de localisé).
- **Partners** : `name`, `category`, `logo`, `url`, `order`, `active`.
- **Media** : `alt`/`caption` localisés, `credit` ; SVG sûrs autorisés (commit 9419b5e).
- **SiteSettings** (global) : organisation, `socialProfiles[]`, contact (bureau, siège +
  `headOfficeConfirmed`, téléphone, e-mail), SEO accueil/actualités, GTM.
- Adapter Postgres `push: false`, migrations dans `src/migrations` (3 migrations).

### 1.4 Routes publiques actuelles

- `/actualites` : filtre `?projet=<slug>` (existe, `noindex`, canonical archive) et
  « Afficher plus » **cumulatif** `?page=N` (lien `<a>` réel, mais pas de route `/page/n/`).
  Page `force-dynamic` (lit `searchParams`).
- `/en/news`, `/en/news/[slug]` ; AR/HE : segment `actualites` conservé.

### 1.5 Cache et revalidation

- Toutes les lectures passent par `unstable_cache` étiqueté (`src/lib/data/queries.ts`) ; tags :
  `posts`, `projects`, `partners`, `press-media`, `site-settings`, `media`.
- `revalidateTag(tag, { expire: 0 })` dans `src/hooks/revalidate.ts`, branché en `afterChange` /
  `afterDelete` de chaque collection. Pas de `'use cache'`, pas de `revalidatePath`.
- Pages article : ISR à la demande (`generateStaticParams → []`). Archive, sitemap, llms.txt :
  `force-dynamic` (données en cache, mais rendu à chaque requête).

### 1.6 SEO existant

- `buildMetadata` / `buildAlternates` (`src/lib/seo/metadata.ts`) : canonical, hreflang (+ `x-default`
  FR), OG, robots `noindex, follow`.
- JSON-LD (`src/lib/seo/jsonld.ts`) : `NGO` (`@id` `/#organization`), `BreadcrumbList`,
  `NewsArticle` (`about` = `Thing` nommé, pas d’`@id`), `Event` (selon `actionType`). Échappement `<`
  → `<` dans `src/components/seo/JsonLd.tsx`.
- `sitemap.ts` : accueils ×4, archives, articles ; hreflang si ≥ 2 versions ; pas de `x-default`.
- `robots.ts` : hors production `disallow: /` ; production : `/admin`, `/api/` interdits.
- `llms.txt` : `[locale]/llms.txt/route.ts` (projets + articles indexables).
- Disponibilité d’une langue (`src/lib/data/availability.ts`) : traduction **générée** (même
  automatique, même `outdated`) = langue disponible, au sitemap et en hreflang. → contraire à D-06.

### 1.7 Traduction automatique

- Une seule tâche Payload : `translateDocument` (file `translation`), collections `posts`
  (titre, chapô, contenu, SEO), `projects` (`name`, `description`), `media` (`alt`, `caption`).
  **Pas** de `translatePost` / `translateProject` distincts.
- Hash des champs sources (`translationSourceHash`) ; modification FR → statut `outdated` par locale
  (`translations.<en|ar|he>.status`), `manual` si édition humaine. Anti-boucle :
  `context.skipTranslation`. Fournisseur réel : TODO(AJM) (seul `pseudo` existe, refusé en prod).

### 1.8 Tests

- Vitest unitaires (`tests/unit/*.test.ts`, 8 fichiers, 36 tests) et intégration
  (`tests/int/translation.int.test.ts`, Postgres requis) ; Playwright (`tests/e2e/site.spec.ts`,
  desktop + Pixel 7, serveur seedé `--demo`). Pas d’axe.

### 1.9 Fichiers de référence

- `docs/reference/projet-jewish-days.html` : **absent** (bloquant phase 2, voir §3).
- `docs/migration/wordpress-export.csv` : **absent** (bloquant phase 4 pour les 17 URL EN).
- Aucun autre CSV/HTML dans le dépôt.

---

## 2. Écarts doc ↔ dépôt et décisions proposées

Chaque décision a une recommandation. **Feu vert = j’applique les recommandations**, sauf contre-ordre.

| #   | Écart                                                                                                                                                                                                                                                                                               | Recommandation                                                                                                                                                                                                                                                                                                                                                                                                 |
| --- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| D1  | **Slugs projet** : la mission fixe `projets-educatifs`, `cooperation-academique`, `spectacles`, `fetes-juives` ; la base a `cooperation-projets-educatifs`, `cooperation-academique-internationale`, `production-spectacles`, `celebration-fetes-juives`. Le slug devient immuable et sert d’`@id`. | Adopter les slugs de la mission **maintenant** (site pas encore indexé). Le seed renomme les 4 projets existants (correspondance ancien → nouveau, sans doublon). `?projet=<ancien>` → 404, pas de redirection (URL jamais publiées).                                                                                                                                                                          |
| D2  | **Noms** : mission « Le Maroc aujourd’hui et demain — MADEM » ; base/09_CONTENT « Le Maroc aujourd’hui et demain (MADEM) ». **Ordre** : mission Jewish Days = 1 ; 09_CONTENT MADEM = 1.                                                                                                             | Garder noms et ordre d’affichage de 09_CONTENT (règle CLAUDE.md « texte exact »). L’ordre de la mission = ordre de publication, noté dans `docs/content/projets-a-rediger.md`.                                                                                                                                                                                                                                 |
| D3  | **Barre finale** : la mission veut `/projets/jewish-days/` (canonical avec slash) ; le site redirige aujourd’hui vers l’URL **sans** slash.                                                                                                                                                         | Basculer **tout le site** en barre finale (`trailingSlash: true`, proxy inversé : sans slash → 308 avec slash), canonicals/sitemap/hreflang alignés. Coût faible avant mise en ligne ; cohérent avec les anciennes URL WordPress.                                                                                                                                                                              |
| D4  | **Langues non relues** : D-06 « publiée, au sitemap, en hreflang seulement après relecture humaine ». Aujourd’hui une traduction automatique est publique.                                                                                                                                          | Une locale ≠ FR n’est **publique** qu’avec `reviewedAt` renseigné ; sinon 404 et sélecteur « en relecture » / « pas encore ». Publique mais relue **avant** la dernière modif FR = `noindex` (traduction obsolète). Posts : `translations.<l>.reviewedAt/reviewedBy` (nouveaux champs) ; Projects : groupe `review` localisé (spec). Toute écriture du job de traduction vide `reviewedAt` de la locale cible. |
| D5  | **AR / HE** : « ne pas activer en prod ». Aujourd’hui `/ar` et `/he` sont servis partout.                                                                                                                                                                                                           | Variable `PUBLIC_LOCALES` (défaut production : `fr,en` ; défaut local/preview : toutes). Locale hors liste → 404, absente du sitemap, du hreflang et du sélecteur. Aucune config Vercel modifiée : défaut dans le code.                                                                                                                                                                                        |
| D6  | **Posts.author** : texte libre (mission : relation Users).                                                                                                                                                                                                                                          | Garder `author` (texte, données existantes) ; ajouter `authorUser` (relation Users, facultatif). JSON-LD : `Person` depuis l’utilisateur (`name`, `jobTitle`) sinon le texte.                                                                                                                                                                                                                                  |
| D7  | **Posts événement** : mission `isEvent` + groupe `event {start,end,placeName,city,country,publicAccess}` ; base : `eventStart`, `eventEnd`, `location` à plat.                                                                                                                                      | Ne pas déplacer les colonnes existantes (perte/renommage). Ajouter `isEvent` (checkbox), `eventCity`, `eventCountry` (défaut MA), `eventPublicAccess` ; `location` = nom du lieu ; champs visibles si `isEvent`. Migration : `isEvent = true` là où `eventStart` existe et `actionType` est un type d’événement.                                                                                               |
| D8  | **Posts.project requis** : non requis aujourd’hui ; 14/14 posts locaux ont un projet.                                                                                                                                                                                                               | Rendre requis (migration `NOT NULL`, sûre sur les données actuelles ; à re-vérifier sur Neon avant migration).                                                                                                                                                                                                                                                                                                 |
| D9  | **Posts.excerpt 140–160** : `maxLength` 400 aujourd’hui.                                                                                                                                                                                                                                            | Pas de validation bloquante (casserait des contenus) : compteur + avertissement admin, cible 140–160.                                                                                                                                                                                                                                                                                                          |
| D10 | **Projects.description** existante (09_CONTENT, cartes) vs nouveau `definition`.                                                                                                                                                                                                                    | Garder les deux : `description` = texte institutionnel des cartes ; `definition` = réponse directe AEO (page projet, meta, JSON-LD). Aucun champ existant ne change de localisation → pas d’arrêt §0.6.                                                                                                                                                                                                        |
| D11 | **Pagination** : cumulatif `?page=N`.                                                                                                                                                                                                                                                               | Vraies routes `/actualites/page/[n]/` et `/en/news/page/[n]/` (page 1 : 10, puis 9 par page, liens `<a href>` précédent/suivant/numéros), `index, follow` + canonical propre, hors sitemap. `/actualites/page/1/` → 301 `/actualites/`. `?page=N` → 301 vers la route. Le cumul « Afficher plus » disparaît (amélioration progressive possible plus tard).                                                     |
| D12 | **Archive statique** (Neon ne doit pas être réveillé par un robot).                                                                                                                                                                                                                                 | Archive + pagination en ISR (plus de `searchParams`). Filtre `?projet=x` : le proxy le réécrit vers une route interne ISR (`/[locale]/actualites/filtre/[projet]`), inaccessible directement (404). `noindex, follow` + lien « Voir la page du projet ».                                                                                                                                                       |
| D13 | **Seed** : mission `src/seed/projects.ts` ; convention dépôt `scripts/*.ts`.                                                                                                                                                                                                                        | `scripts/seed-projects.ts` + `pnpm seed:projects` (`payload run`). Refuse de tourner si `VERCEL_ENV=production` ou `NODE_ENV=production`.                                                                                                                                                                                                                                                                      |
| D14 | **Articles rattachés** : les 18 articles WordPress ne sont pas en base.                                                                                                                                                                                                                             | Le seed rattache par slug **si l’article existe**, sinon le liste (rapport). Étapes Jewish Days : `post` vide tant que l’article n’existe pas (critère « evidence » non satisfait → `noindex`, attendu de toute façon).                                                                                                                                                                                        |
| D15 | **CTA contact** : le sujet est un `select` à valeurs fixes (`general`, `partnership`, `documents`, `press`).                                                                                                                                                                                        | « Proposer un partenariat » → `/#contact` avec `?sujet=partnership&projet=<slug>` ; « Être prévenu » → `sujet=general`. Le formulaire (déjà client) lit l’URL au montage (sans `useSearchParams`, accueil reste statique) et pré-remplit sujet + « Projet : {name} » dans le message.                                                                                                                          |
| D16 | **JSON-LD article** : `NewsArticle` + `about: Thing`.                                                                                                                                                                                                                                               | `Article` (comme la mission), `about: { @id: projectId(slug) }`, `Event` seulement si `isEvent` + dates + lieu physique, `superEvent` si projet `EventSeries`.                                                                                                                                                                                                                                                 |
| D17 | **Sitemap / llms.txt dynamiques** : `force-dynamic` mais données en cache.                                                                                                                                                                                                                          | Garder dynamique (le build n’accède pas à la base, choix existant) ; aucune requête Neon tant que le cache est chaud. Documenté.                                                                                                                                                                                                                                                                               |
| D18 | **Projet « publié »** : pas de statut brouillon sur Projects.                                                                                                                                                                                                                                       | `active` = publié. Inactif : pas de page (404), carte sans lien sur `/projets/`.                                                                                                                                                                                                                                                                                                                               |
| D19 | **`@id` et SITE_URL** : `getSiteUrl()` existe (`src/lib/site-url.ts`).                                                                                                                                                                                                                              | Constantes `SITE_URL`, `ORG_ID`, `projectId()` dans `src/lib/seo/ids.ts`, fondées sur `getSiteUrl()` ; `projectId` toujours sur l’URL FR avec barre finale.                                                                                                                                                                                                                                                    |

---

## 3. Bloquants — à fournir

1. **`docs/reference/projet-jewish-days.html`** (maquette page projet). Sans elle, la phase 2 ne
   démarre pas (règle §5). Les phases 1, 3 (hors rendu), 4 (FR + archives) et 5 peuvent avancer.
2. **`docs/migration/wordpress-export.csv`**. Sans lui, les 17 URL EN ne sont pas créées (les 18 FR,
   les 410 connus — IDs 3302, 4354, 3256 — et les archives WP le sont). Pour 3302/4354, le slug EN est
   lu dans le CSV : sans CSV, ces deux 410 attendent aussi.
3. **Validation des décisions D1–D19** (ou contre-ordre).

---

## 4. Phases

Chaque phase : `pnpm typecheck`, `pnpm lint`, `pnpm test`, `pnpm test:int`, `pnpm build` ; commit
Conventional Commits ; arrêt si échec. Migrations générées par `pnpm migrate:create`, appliquées
**uniquement** sur la base locale.

### Phase 1 — Modèle de données (`feat(projects): …`)

- `src/collections/Projects.ts` : champs §4.1 (tous nouveaux champs localisés dès création),
  `schemaType`, `familyLabel` (défaut déduit), `definition` (compteur de mots admin),
  `facts {since, places[], frequency, audience, programme, nextDate}`, `partners[]`, `body` (Lexical,
  validation ≥ 1 H2), `milestones[]`, `keyFigures[]` (source obligatoire : refus d’enregistrement),
  `sources[]`, `courseDetails` (si `Course`), `hasPublications` + `publications[]`,
  `relatedProjects` (max 2), `editorialChecks`, `review` (localisé), `indexOverride` +
  `overrideReason`, `indexStatus` / `indexMissing` (localisés, lecture seule), `responsible`, `seo`.
  Avertissement admin si slug modifié après publication.
- Validateur d’URL : `https://…` ou chemin interne (`/…`, `#…`) pour `sourceUrl`.
- `src/collections/Posts.ts` : D6, D7, D8, D9 ; `translations.<l>.reviewedAt/reviewedBy` (D4).
- `src/collections/Users.ts` : `jobTitle`, `bio` (localisés). Rôle admin : la mission réserve
  `force-index` aux admins mais Users n’a pas de rôles → ajout `role` (`admin` | `editor`, défaut
  `editor` ; utilisateurs existants migrés en `admin`).
- `src/collections/PressMedia.ts` : `language`, `projects` (hasMany). `Partners.ts` : `projects`.
- `src/lib/projects/completeness.ts` : fonction pure `evaluateProjectCompleteness` (5 critères §4.3,
  override) + `tests/unit/completeness.test.ts`.
- Hooks `src/hooks/projectIndex.ts` : `beforeChange` (locale courante) ; `afterChange` FR → recalcul
  des autres locales (écriture avec `context.skipTranslation`, `skipIndexRecalc`) ; Posts
  `afterChange`/`afterDelete` → recalcul du projet ancien et nouveau si `project`/`status` changent.
- Composant admin `src/components/admin/IndexChecklist.tsx` (barre latérale : 5 critères ✓/✗ +
  manquants pour la locale courante) ; `pnpm generate:importmap`.
- Traduction (§4.4) : `src/lib/translation/fields.ts` ajoute les champs texte localisés de Projects
  (`definition`, `familyLabel`, `facts.*`, `body`, titres/résumés d’étapes, libellés de chiffres,
  titres de sources, `seo.*`) ; le job vide `reviewedAt` de la locale cible ; statuts `outdated`
  inchangés.
- Revalidation (§4.5) : tags existants + nouveaux tags `project:<slug>` ; PressMedia/Partners
  revalident `projects`.
- Migration `…_seo_project_pages` + `pnpm generate:types`.

### Phase 2 — Gabarits (`feat(projects): …`) — **après réception de la maquette**

- Routes : `src/app/(frontend)/[locale]/projets/page.tsx` et `projets/[slug]/page.tsx` (ISR,
  `generateStaticParams → []`) ; proxy : `/en/projects/*` → interne `projets`, `/en/projets` → 404.
- `src/lib/i18n/routes.ts` : `projectsPath`, `projectPath`, segment `projectsSegment`
  (`fr: projets`, `en: projects`, AR/HE : `projets` provisoire, non activé — D5).
- Composants `src/components/project/` : `ProjectHero`, `ProjectFactSheet`, `NextEditionBox`,
  `LanguageAvailability`, `ProjectBody` (réutilise `RichContent`), `MilestonesTimeline`,
  `KeyFigures`, `ProjectPosts` (réutilise `NewsCard`), `PressAndPartners`, `SourcesList`,
  `ProjectCta`, `UpdatedLine` ; `Breadcrumb` existant. Server Components uniquement (aucun client
  ajouté, hors formulaire existant).
- Index `/projets/` : grille des 11 (réutilise `ProjectWindow`).
- Archive : routes `page/[n]` (D11), filtre interne (D12) + lien « Voir la page du projet ».
- Maillage §5.3 : Header « Projets » → `/projets/` (+ état courant), cartes accueil → page projet,
  article : fil d’Ariane Accueil › Projets › {projet} › {article} + lien « Projet : {name} »,
  « En bref » → page projet.
- D3 (barre finale) et D5 (`PUBLIC_LOCALES`) appliqués ici (proxy + helpers + tests de routes).

### Phase 3 — SEO technique (`feat(seo): …`)

- `src/lib/seo/ids.ts` (D19) ; `jsonld.ts` : `organization()` (valeurs §6.2, `sameAs` depuis
  `socialProfiles`), `projectEntity()` (`EventSeries` / `Project` / `Course` / Édition + `ItemList`
  de `Book`), `webPage()`, `breadcrumb()`, `itemList()`, `article()` (D16), `event()` ; aucun
  `FAQPage`/`HowTo`.
- `generateMetadata` projet : titre ≤ 60, description, canonical avec barre finale, robots depuis
  `indexStatus`, hreflang vers locales indexables seulement + `x-default` FR, OG avec repli.
- Articles et accueil : hreflang limité aux locales publiques relues (D4/D5) ; accueil : `NGO` +
  `WebSite`.
- `sitemap.ts` : §6.3 (pages projet indexables, `/projets/` si ≥ 1 indexable, articles relus,
  `lastmod` = `updatedAt`, aucune pagination ni filtre ni `noindex`).
- `robots.ts` : groupes explicites Googlebot, Bingbot, OAI-SearchBot, PerplexityBot, ClaudeBot ;
  `/admin`, `/api` interdits ; sitemap ; commentaire `TODO(AJM)` pour `Google-Extended`. Hors
  production : inchangé (`disallow: /`).
- `llms.txt` : projets indexables (ligne tirée de `definition`), contenus publiés et relus ;
  `/en/llms.txt` seulement si l’anglais est relu.

### Phase 4 — Anciennes URL (`feat(seo): …`)

- `src/lib/seo/legacy-redirects.ts` : table `{ from, status: 301 | 410, to? }` ; 18 articles FR
  (§7.1) ; 410 IDs 3256 (`/en/__trashed/`), 3302, 4354 ; URL EN depuis le CSV ; archives WP (§7.3)
  par motifs → `/actualites/`.
- `src/proxy.ts` : traité **avant** la normalisation de la barre finale (aucune chaîne) ; 301 et 410
  (réponse 410 HTML minimale, `noindex`).
- `tests/unit/legacy-redirects.test.ts` : chaque entrée a un statut, aucune destination n’est
  elle-même redirigée.

### Phase 5 — Seed (`feat(projects): …`)

- `scripts/seed-projects.ts` (D13) : upsert par slug, renommage D1, 11 projets (`schemaType`,
  `familyLabel`), Jewish Days complet **mot pour mot** (§8.2), `originalValueConfirmed=false`,
  `review.fr` vide ; partenaires Jewish Days (création si absents, sans URL ni logo) ; 6 PressMedia
  (§8.3) ; rattachements d’articles si présents (D14).
- `docs/content/projets-a-rediger.md` : questions par projet pour AJM.

### Phase 6 — Tests (`test(seo): …`)

- Unitaires : completeness (échec par critère, complet, obsolète, `force-noindex`, `force-index` sans
  motif), JSON-LD (pas d’`undefined`, `@context`, `@id` stables, `about`/`superEvent`, pas de
  `FAQPage`/`HowTo`), redirections, routes (barre finale, projets, pagination).
- E2E : les 11 scénarios §9.2 ; le scénario 2 bascule la validation via l’API Payload (connexion
  admin de test `SEED_ADMIN_*`), ignoré si identifiants absents. Ajout `@axe-core/playwright`
  (zéro violation `serious`/`critical` sur `/projets/` et `/projets/jewish-days/`).
- Débordement horizontal 320/390/900/1440, mode sombre, `dir="rtl"`.
- Mesure Lighthouse mobile locale (LCP, CLS) sur `/projets/jewish-days/`.

### Fin — revue indépendante + rapport §11

Sous-agent de revue sur le diff complet `origin/main…feat/seo-pages-projet`, corrections, rapport.

---

## 5. Hors périmètre (rappel §10)

Pas de `FAQPage`/`HowTo`, pas de pages catégorie/étiquette/auteur/année/lieu, pas de redirection
massive vers `/`, aucun texte éditorial hors §8, AR/HE non activés en prod, aucune modification
Cloudflare/Vercel, aucune migration ni seed en production.
