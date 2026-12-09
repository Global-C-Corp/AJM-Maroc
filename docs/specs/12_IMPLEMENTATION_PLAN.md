# Plan d’implémentation Claude Code

Travailler par étapes. Garder le projet buildable entre les étapes.

## Phase 1 — Bootstrap

1. Initialiser Next.js + Payload dans le même repository.
2. Configurer TypeScript strict, lint et formatage.
3. Configurer Tailwind.
4. Ajouter la fondation design tokens light-only.
5. Préparer Neon et Vercel Blob.

**Sortie :** application vide buildable + admin Payload accessible.

## Phase 2 — CMS

1. `Media`
2. `Projects`
3. `Partners`
4. `PressMedia`
5. `Posts`
6. `SiteSettings`
7. seeds minimaux des 11 Projects

**Sortie :** schéma stable permettant de saisir les contenus.

## Phase 3 — Shell + design system

1. Header
2. MobileMenu
3. LanguageSelector
4. Footer
5. Button / Link / Icon
6. form primitives
7. Breadcrumb

**Sortie :** layout global accessible et responsive.

## Phase 4 — Landing

1. Hero
2. Association
3. ProjectRail
4. PressMediaStrip
5. LatestPosts
6. Partners
7. Social
8. Contact

Reproduire l’intention du prototype HTML, avec les corrections du pack.

## Phase 5 — Actualités

1. archive server-rendered ;
2. ProjectFilter ;
3. NewsCard ;
4. query `?projet=slug` ;
5. pagination / load more ;
6. empty state.

## Phase 6 — Article

1. ArticleHeader
2. FeaturedMedia
3. ArticleBrief
4. RichContent
5. Gallery / Lightbox
6. attribution
7. RelatedPosts

## Phase 7 — Localisation

1. locale routing ;
2. `lang` / `dir` ;
3. localized Payload fields ;
4. language selector ;
5. translation statuses ;
6. job infrastructure ;
7. provider adapter ;
8. anti-loop.

Le provider réel reste configurable.

## Phase 8 — SEO/AEO/GEO

1. metadata ;
2. canonical ;
3. OG ;
4. structured data ;
5. sitemap ;
6. robots ;
7. hreflang ;
8. `llms.txt`.

## Phase 9 — Security / consent

1. contact validation ;
2. rate limiting ;
3. anti-spam ;
4. consent UI ;
5. GTM ;
6. GA4 ;
7. cookie preference storage.

## Phase 10 — Infra

1. production env ;
2. Neon prod ;
3. Blob prod ;
4. Vercel ;
5. Cloudflare ;
6. domain ;
7. monitoring.

## Phase 11 — QA

1. desktop ;
2. mobile ;
3. keyboard ;
4. RTL ;
5. reduced motion ;
6. accessibility ;
7. performance ;
8. SEO ;
9. build production ;
10. content sanity.

## Règle de progression

Ne pas implémenter un gros lot suivant si le lot courant ne build pas.

Créer des TODO explicites pour les données AJM encore manquantes plutôt que d’inventer.
