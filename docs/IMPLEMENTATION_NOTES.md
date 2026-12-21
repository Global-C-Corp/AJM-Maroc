# Notes d’implémentation

État au 14 décembre 2026. Référence : `docs/specs/01 → 13` et `CLAUDE.md`.

## 1. Stack retenue (versions stables au moment de l’implémentation)

Next.js 16.4 (App Router, Turbopack) · React 19.2 · Payload 3.95 (`@payloadcms/db-postgres`,
`storage-vercel-blob`, `richtext-lexical`) · Tailwind CSS 4 · Base UI 1.9 · Zod 4 ·
Vitest 4 · Playwright 1.63 · icônes `@iconify-json/streamline-flex-color`.
Documents PDF : `pdfjs-dist` 6.5 (vignette dans l’admin uniquement), `@vercel/blob` 2.3.1 et
`@payloadcms/plugin-cloud-storage` 3.95.0 (adaptateur Blob) ; `pdf-lib` en dépendance de
développement (PDF de test générés par le code).

## 2. État par périmètre

| Périmètre                                                                                                    | État                                    |
| ------------------------------------------------------------------------------------------------------------ | --------------------------------------- |
| Collections Payload : Users, Posts, Projects, Media, Partners, PressMedia ; global SiteSettings              | ✅                                      |
| Seed idempotent : 11 projets (textes exacts 09_CONTENT), coordonnées                                         | ✅                                      |
| Landing (hero, association, projets, presse, dernières actus, partenaires, réseaux, contact)                 | ✅                                      |
| Archive actualités (filtre projet sticky, « Afficher plus » cumulatif, états vides, 404 projet inconnu)      | ✅                                      |
| Article (bandeau, « En bref » sticky, contenu riche, programme, galerie, embeds au clic, attribution, liées) | ✅                                      |
| Routage FR / EN / AR / HE, `lang` + `dir`, RTL (propriétés logiques, règle ESLint)                           | ✅                                      |
| Traduction asynchrone FR → EN / AR / HE (statuts, anti-boucle, obsolescence)                                 | ✅ (fournisseur réel : TODO)            |
| SEO : metadata, canonical, hreflang (locales disponibles), Open Graph, JSON-LD, sitemap, robots, llms.txt    | ✅                                      |
| Sécurité : en-têtes, CSP, rate limiting, anti-spam, verrouillage de compte                                   | ✅                                      |
| Consentement + GTM / GA4 (Consent Mode v2)                                                                   | ✅ (IDs : TODO)                         |
| Formulaire de contact                                                                                        | ✅ côté site — envoi : TODO fournisseur |
| Content Graph interne (squelette)                                                                            | ✅                                      |
| Documents PDF : médiathèque, `/documents/[filename]`, pages projet et article, JSON-LD `DigitalDocument`     | ✅ (documents réels : AJM)              |
| Déploiement Vercel / Neon / Blob / Cloudflare                                                                | ⏳ non réalisé (voir `DEPLOYMENT.md`)   |

## 3. Décisions techniques

### Rendu et cache

- Pages **Server Components** ; Client Components uniquement pour : sélecteur de langue, menu
  mobile, défilement des projets, bandeau presse, formulaire, consentement, galerie, embeds,
  pages 404 / erreur.
- **ISR à la demande** : `generateStaticParams()` renvoie `[]` (aucun accès base au build) ; les
  pages sont rendues à la première visite puis servies depuis le cache. Les requêtes passent par
  `unstable_cache` étiqueté ; les hooks Payload appellent `revalidateTag` (posts, projects,
  partners, press-media, site-settings, media).
- L’archive lit `?projet=` / `?page=` : elle est rendue à chaque requête (`force-dynamic`), ses
  données restant en cache.
- « Afficher plus d’actualités » (maquette) : lien vers `?page=N` qui affiche **cumulativement**
  `10 + 9 × (N − 1)` publications (fonctionne sans JavaScript, `scroll={false}`). Toute URL filtrée
  ou `page > 1` est `noindex, follow` avec canonical sur l’archive ; une page au-delà du total
  renvoie 404.
- `not-found` est un Client Component léger (locale via `useParams`) : Next.js joint `not-found` à
  chaque route du segment ; un composant serveur utilisant `headers()` rendait toutes les pages
  dynamiques. Conséquence : la page 404 a un en-tête simplifié (bandeau bleu + pictogramme AJM),
  sans le menu complet.
- Les URLs de médias renvoyées par Payload (absolues) sont ramenées en chemins relatifs pour
  `next/image` ; le point focal Payload est appliqué au recadrage.

### Routage

- `src/proxy.ts` (ex-middleware) : FR sans préfixe ; `/fr/*` → 308 vers `/*` ; slash final → 308 ;
  `/en/news/*` réécrit vers le dossier interne `actualites` ; `/en/actualites/*` → 404 (une seule
  URL publique par contenu). Slug partagé entre langues (V1).
- AR / HE : segment `actualites` conservé, aucune traduction de segment inventée (TODO(AJM)).

### Pages projet et SEO (D-06, plan `docs/plans/seo-pages-projet.md`)

- Langues publiques (D5) : `PUBLIC_LOCALES`, sinon `fr,en,ar,he` sur le site de production
  (AR / HE ouverts le 21 décembre 2026, après la traduction intégrale) et toutes les langues
  ailleurs. « Production » a une seule définition (`isProductionSite`, `src/lib/site-url.ts`),
  partagée avec robots.txt : `VERCEL_ENV=production`, ou `NODE_ENV=production` hors Vercel. Pour
  refermer une langue sans changer le code : définir `PUBLIC_LOCALES` (ex. `fr,en`) sur Vercel.
- Traductions (D4) : hors français, une page projet n’est servie qu’avec une relecture humaine
  (`review.reviewedAt`), et n’est indexable que relue et à jour. Le forçage `force-index` (avec
  motif) ne lève jamais ce critère de langue (`force-index-language`).
- Article sans traduction publiée : `/en/news/{slug}/` (ou AR / HE) redirige en 307 vers l’article
  français, temporairement, jusqu’à la publication de la traduction ; slug inconnu → 404.
- API publique : les champs éditoriaux internes des projets (grille d’indexation, relecture,
  forçage, état de traduction) ne sont lisibles que connecté. Les requêtes serveur qui en ont
  besoin lisent avec `overrideAccess: true` et un `select` explicite.
- Job de traduction : les lignes de tableau (jalons…) sont réécrites à partir du document relu
  juste avant l’écriture et appariées par `id` de ligne ; une modification faite pendant la
  traduction (date d’un jalon) n’est plus écrasée (test d’intégration `translation-race`).
- Étapes de projet : champ `datePrecision` (jour, mois, année ; migration
  `20261213_022539_milestone_date_precision`). Une source qui ne donne que « juin 2023 » est
  saisie au 1er du mois et affichée « juin 2023 » (`datetime` et JSON-LD : `2023-06`), jamais avec
  un jour inventé.
- Contenu des 10 autres projets : classeur AJM, repris mot pour mot dans
  `src/content/projectPages.ts` (consignes éditoriales et « TODO » exclus, détail dans
  `docs/content/projets-a-rediger.md`) ; pages `noindex` jusqu’à validation AJM.
- Redirections du proxy : toujours vers la même origine (`//evil.com` → chemin local).
- JSON-LD `NGO` : téléphone et e-mail lus dans les Réglages du site, faits de la mission en repli ;
  adresse issue de la mission (texte libre dans les Réglages, non structurable).

### Documents PDF (plan `docs/plans/documents-pdf.md`)

- **Médiathèque** : `Media` accepte `application/pdf` (25 Mo au plus). Champs propres aux PDF,
  affichés seulement pour un PDF : nom public (`publicFilename`, `a-z0-9-` + `.pdf`, 80 caractères,
  unique), anciens noms (`previousPublicFilenames`, pour les 301), visibilité (`index`, `noindex`,
  `canonical-to-page` + page canonique), vignette (image), générateur de vignette et panneau
  « Utilisé dans ». Le texte alternatif reste obligatoire pour les images, sans objet pour un PDF.
- **Pièces jointes** : champ partagé `attachments` (`src/fields/attachments.ts`) sur Projets (12 au
  plus) et Publications (5 au plus), onglet « Documents ». Titre et description localisés dès la
  création ; type, date, langue du fichier et publication liée (`relatedPost`) communs à toutes les
  langues. Le champ `file` porte une `admin.condition` toujours vraie : l’adaptateur Postgres ne
  pose alors pas de NOT NULL (sinon une ancienne version d’article bloquait la suppression d’un
  PDF retiré des pages) ; la validation « requis » reste active (migration
  `20261214_124720_documents_pdf_file_nullable`).
- **« Utilisé dans » plutôt qu’un champ join** : un join polymorphe sur `attachments.file`
  échoue sous Postgres (« Polymorphic join collection "projects" has no "attachments_file"
  column »). Un champ UI serveur liste les pages qui citent le PDF ; la suppression d’un PDF encore
  joint est refusée avec cette liste (« Ce fichier est joint à : … »).
- **Vignette** : générée dans le navigateur de l’éditeur (pdfjs, page 1), jamais côté serveur ;
  pdfjs n’entre dans aucun bundle public. L’image importée porte le marqueur caché `generatedFor`
  (id du PDF, entier sans clé étrangère ; migration `20261214_131417_documents_pdf_generated_thumbnail`).
  Seule une image marquée pour ce PDF, et vignette d’aucun autre média, est supprimée avec le PDF
  ou à son remplacement ; une image choisie à la main ne l’est jamais, quel que soit son nom.
- **Route `/documents/[filename]`** : seule URL publique d’un PDF (jamais l’URL Blob ni
  `/api/media/file/…`). Flux sans mise en mémoire, `Range` (206 / 416), `inline`, ancien nom → 301,
  nom invalide → 404, barre finale → 308. Un ancien nom ne redirige que vers un PDF encore servi
  (sinon 404 : le nom actuel d’un PDF retiré n’est pas révélé). Ordre RFC 9110 : `If-None-Match`
  (304) avant `Range` ; `If-Range` périmé → fichier entier ; plage validée ici puis transmise au
  stockage sous la forme `bytes=début-fin` (Blob et disque répondent pareil). 416 en `no-store`,
  206 en `private, max-age=300` (jamais stockées par un CDN partagé). Un nom introuvable ne crée
  pas d’entrée de cache. `X-Robots-Tag: noindex` pour un PDF non indexable,
  en-tête `Link rel=canonical` pour `canonical-to-page` (seulement vers une page servie : article
  publié, ou projet actif avec `PROJECT_PAGES_LIVE`). `Cache-Control: public, max-age=300,
s-maxage=3600, stale-while-revalidate=86400`. Exclue du proxy de locale et de la CSP des pages.
  Next 16 retire `Content-Length` des réponses de route : réponses en `chunked` (taille affichée
  sur la page avant le téléchargement). Retrait urgent d’un PDF : détacher ou dépublier invalide
  le cache Next ; le CDN peut servir la copie jusqu’à 1 h (`s-maxage`) : purger l’URL
  `/documents/<nom>` dans Vercel (et Cloudflare si proxy).
- **Stockage** : adaptateur Vercel Blob (`clientUploads`, sans suffixe aléatoire, sans préfixe)
  activé seulement si `BLOB_READ_WRITE_TOKEN` est défini ; sinon fichiers locaux `media/`.
  Le contrôle d’accès Payload n’est pas désactivé.
- **Pages** : section `#documents` sur la page projet (avant la chronologie, fait « n documents
  PDF » dans le bandeau, ligne de fiche, lien PDF sur l’étape liée) ; carte « Document joint »
  dans le bandeau d’article, liste `#documents-joints` à partir de 2 documents, lien « Tous les
  documents du projet » dans l’encadré. Server Components uniquement. « Lié à » n’affiche qu’une
  publication publiée et disponible dans la langue de la page. Titre ou description non traduits :
  repli français avec `lang="fr"`. Couverture CSS (zellige, année) quand aucune vignette n’existe.
- **SEO** : nœuds `DigitalDocument` (`@id` = URL publique) pour les PDF indexables, reliés par
  `subjectOf` au projet et à l’événement de l’article ; aucun PDF dans le sitemap ni `llms.txt`.
- **Cache** : tag `documents`, `CACHE_VERSION = 'd07-2'` (pages), clé `d07-2` (route).
- **Tests qui écrivent en base** (intégration documents, fixtures) : garde
  `tests/helpers/db.ts`, échec si la base n’est pas locale (sauf `TEST_DATABASE_DISPOSABLE=1`
  pour une branche Neon de test), si `VERCEL_ENV=production` ou si `BLOB_READ_WRITE_TOKEN` est
  défini. Les autres tests d’intégration (antérieurs) exigent `TRANSLATION_PROVIDER=pseudo`.
- **Fixtures de test** : `tests/e2e/fixtures/documents.ts` (`setup` / `teardown`, base locale
  ou branche jetable) crée trois PDF générés par le code et les joint à madem et à trois articles de
  démonstration. Compte rédacteur e2e créé seulement si `E2E_ADMIN_PASSWORD` est défini dans
  l’environnement. Les tests e2e de l’admin exigent un serveur à l’URL de `NEXT_PUBLIC_SITE_URL`
  (protection CSRF de Payload sur le cookie de session).

### Traduction

- Enregistrement FR **jamais bloqué** : le hook calcule un hash des champs traduisibles ; s’il change,
  les traductions existantes passent `outdated` (sinon `translating`) et un job est mis en file.
- Job `translateDocument` (file `translation`) : un appel fournisseur par locale, segments par bloc
  Lexical avec balises `<x id>` (structure, liens, médias, blocs préservés), vérification du hash
  avant écriture (une version FR plus récente annule le job), écriture avec
  `context.skipTranslation` → **aucune relance** (testé).
- Exécution : `after()` juste après la réponse, cron Vercel en filet de sécurité, `autoRun` en local.
- Disponibilité publique d’une traduction : publiée **et** `translatedAt` présent **et** statut ≠
  `error`. Une traduction `outdated` reste servie jusqu’au rafraîchissement. Le hreflang, le
  sélecteur de langue, le sitemap et `llms.txt` n’annoncent que les locales disponibles.
- Édition humaine dans une locale cible → `manual: true`, `up-to-date`, pas de job.
- ⚠️ **Point à arbitrer (AJM)** : une modification FR ultérieure rafraîchit toutes les traductions,
  y compris une traduction corrigée à la main (elle est réécrite). Alternative possible : ne pas
  réécrire les traductions `manual` et les laisser `outdated` pour relecture humaine.
- Seul un fournisseur `pseudo` (développement) existe ; il est refusé en production. Sans
  fournisseur, les statuts passent `error` avec un message explicite et le FR reste publiable.
- Textes d’affichage localisés (migration `20261221_173622_localize_display_texts`) : lieu et
  crédits d’un article, rôle des intervenants, ville des lieux et de la prochaine date d’un projet,
  lieu des jalons, période des partenaires de projet, nom des partenaires, adresse du bureau. La
  migration recopie la valeur existante dans chaque langue avant de supprimer l’ancienne colonne
  (rien n’est perdu). Lieu, crédits et rôles entrent dans le texte source (hash) des articles.
- Traductions AR / HE versionnées dans `content/translations/` (texte source figé dans `source/`) et
  appliquées par la migration `20261221_180000_ar_he_editorial_translations`
  (`src/lib/translation/applyEditorial.ts`) : écriture des seules locales AR / HE, document ignoré
  si son français a changé depuis l’export, statuts `up-to-date` + `reviewedAt`, hash source
  recalculé. `scripts/i18n/export-sources.ts` réexporte l’état d’une base (lecture seule).
- Texte riche en page RTL : e-mails, URL et téléphones isolés dans un `<span dir="ltr">`
  (`src/lib/i18n/bidi.ts`, convertisseur `text` de `RichContent`).

### Sécurité

- En-têtes : `X-Content-Type-Options`, `Referrer-Policy`, `X-Frame-Options`, `Permissions-Policy`,
  HSTS ; CSP sur les pages publiques (sources limitées : GTM/GA, embeds autorisés) ; `noindex` sur
  `/admin` et `/api`.
- CSP : `script-src 'unsafe-inline'` est conservé car les pages sont statiques (ISR) et ne peuvent
  pas porter de nonce par requête. TODO : passer aux nonces si le rendu devient dynamique.
- Rate limiting en base (table `rate_limits`, upsert atomique, IP hachée avec `PAYLOAD_SECRET`) :
  contact 5 / 10 min et 20 / 24 h, connexion 10 / 15 min, mot de passe oublié 5 / h, jobs.
  Valeurs de départ (TODO(AJM)). Verrouillage de compte : 5 échecs → 15 min.
- Formulaire : contrôle d’origine, taille max 16 Ko, honeypot, délai minimal de saisie, 3 liens max,
  validation Zod partagée client / serveur, aucune donnée du message dans les logs.
- Médias : SVG refusé, noms de fichiers assainis. Embeds : URL d’un fournisseur connu en https
  uniquement (aucun HTML), `youtube-nocookie`, Vimeo `dnt=1`, chargement après clic.
- Cron : comparaison à temps constant du `CRON_SECRET`.

### Design system

- Light theme uniquement : `color-scheme: light`, variante `dark:` neutralisée et interdite par ESLint
  (test e2e avec système en mode sombre).
- Propriétés logiques partout ; ESLint bloque `ml-/mr-/pl-/pr-/left-/right-` dans les classes.
- Polices : Zilla Slab (titres latins), IBM Plex Sans (corps), IBM Plex Sans Arabic / Hebrew
  (non préchargées) pour AR / HE.
- Icônes Streamline Flex Color (39 icônes extraites, `scripts/generate-icons.ts`) ; le jeu gratuit
  ne contient ni flèches ni chevrons : glyphes au trait dessinés localement. Les couleurs d’origine
  sont remplacées par des variables CSS (`--ic-ink`, `--ic-fill`, `--ic-paper`) pour suivre la
  palette AJM et les fonds bleus (`.icons-on-brand`) ; le script échoue si une couleur inattendue
  apparaît. Crédit CC BY 4.0 « couleurs adaptées » retiré du pied de page à la demande d’AJM
  (14 décembre 2026) : la licence exige une attribution, à placer sur la page des mentions
  légales ou une page de crédits (TODO(AJM)).
- Refonte d’après les trois prototypes : en-tête et hero sur fond de marque, arcade et frise de
  portes en zellige (motifs SVG partagés, `src/components/brand/ZelligeDefs.tsx`, rendus une seule
  fois par page), cartes projet en fenêtre arquée, pied de page marine en quatre colonnes, menu
  mobile et sélecteur de langue en listes déroulantes (Base UI Popover) avec statut de chaque
  langue (« actuelle » / « disponible » / « pas encore »).
- Article : bandeau bleu, image principale qui chevauche le bandeau, colonne « En bref » +
  « Langues » collante (sous 980 px, « En bref » suit le chapeau), bloc Lexical **Programme**
  (horaire + description ; seules les descriptions sont traduites), galerie 6 vignettes + « +N »,
  publications liées avec la raison (« Même projet », « Sélection de la rédaction », « Récent »).
- Bleu de marque fort (`brand-strong`) conservé à `#0f38be` (03_DESIGN_SYSTEM) là où le
  prototype utilisait `#0a44eb`.
- Sections optionnelles vides (presse, partenaires, réseaux sociaux) : non rendues, ni leurs ancres
  de navigation ; pas de double espacement entre deux sections de même fond.
- **Contraste** : `--color-on-brand-muted` passe de `#d7e8ff` (valeur de 03_DESIGN_SYSTEM) à
  `#edf5ff` (`blue-ribbon-50`, même palette). La valeur du spec donne 4,17:1 sur le bleu de marque
  `#145dff`, sous le seuil WCAG AA de 4,5:1 exigé par 13_ACCEPTANCE_CRITERIA (« contrastes
  vérifiés ») ; `#edf5ff` donne 4,7:1. Relevé par axe (D-06, Phase 6), sur toutes les pages.
- Noms accessibles (WCAG 2.5.3, axe `label-content-name-mismatch`) : le lien du logo de l’en-tête
  est nommé par son texte visible précédé de « Accueil » ; le bouton de langue commence par le
  code visible (« FR — Choisir la langue… »).

## 4. Écarts et points d’attention

- **Prototypes HTML** reçus et appliqués (mise en page, composants, hiérarchie). Conformément à
  04_UI_WIREFRAMES, ils ne servent pas de source de données : contenus placeholders remplacés par
  Payload, dark mode et sélecteur LTR/RTL de démonstration supprimés.
- **Textes repris des prototypes, à valider par AJM** (marqués `TODO(AJM)` dans
  `src/content/institutional.ts` et les dictionnaires) : accroche du hero, titre de la section
  association, cinq axes (titre + phrase), intros des sections projets / actualités / partenaires /
  contact, accroche du pied de page. « à Rabat » n’a pas été repris (absent de 09_CONTENT).
- Nouveaux champs : `Projects.shortName` (libellé court des filtres, ex. « MADEM ») et
  `Partners.category` (regroupement institutions / universités / fondations / communauté / autres).
  Migration `20261210_021216_…` ; le seed ne remplace une icône de projet que si elle vaut encore
  l’ancienne valeur par défaut.
- Réseaux sociaux : bandeau jaune « Suivre AJM » sur la landing (comme le prototype), plus dans le
  pied de page ; non rendu tant qu’aucun profil n’est saisi.
- Texte institutionnel repris **à l’identique**, coquille « péservation » comprise (à corriger
  uniquement sur instruction AJM).
- Adresse du siège social : quartier reçu corrompu (« Youssou a »), conservé tel quel en base mais
  **non affiché** (`headOfficeConfirmed = false`) jusqu’à validation.
- Titre du hero et texte institutionnel : traduits en EN, AR et HE (`src/content/institutional.ts`) ;
  le repli français balisé `lang="fr"` ne sert plus que si une langue manque.
- **Traduction intégrale AR / HE** (décembre 2026) : dictionnaires, textes institutionnels,
  19 articles, 11 projets, 50 médias, 47 partenaires et réglages traduits depuis le français.
  Rapport, anomalies FR et points à arbitrer : `docs/content/qa-traduction-ar-he.md`.
- Libellés d’interface EN / AR / HE : à relire par des locuteurs natifs.
- Logo : aucun fourni → pictogramme d’arc du prototype + « AJM » (`BrandMark`, remplacé
  automatiquement par le logo saisi dans les Réglages) ; image de partage par défaut
  `public/og-default.png` typographique (`scripts/generate-og-default.ts`). Pas de favicon.
- Données de démonstration (`pnpm seed -- --demo`) : titres préfixés « [Démo] », refusées en
  production.
- **Documents PDF** : aucun document réel en base (aucun n’a été inventé). Écarts au brief :
  pas de mode sombre (règle du projet) ; `Content-Length` absent des réponses PDF (Next 16) ;
  champ UI « Utilisé dans » au lieu d’un join ; CSP des pages non appliquée à `/documents/` ; pas
  de limitation de débit en base sur `/documents/` (cache CDN) ; `/api/media/file/…` reste lisible
  publiquement (accès `Media` inchangé) ; chronologie sur fond blanc quand la section documents la
  précède ; lien PDF de la chronologie avec le titre en texte masqué ; libellés AR / HE à relire ;
  tests sur Preview Vercel non réalisés (pas de jeton). Admin : un PDF s’affiche « [Untitled] » dans le
  fil d’Ariane (`useAsTitle: 'alt'`, sans texte alternatif pour un PDF) ; la colonne « Utilisé
  dans » fait deux requêtes par ligne. Le titre et la description d’un document joint font
  partie du texte source : joindre un PDF ou modifier ces textes marque les traductions EN / AR / HE « obsolètes » (relecture à refaire,
  politique D-06, à confirmer par AJM).

## 5. TODO(AJM) — informations à fournir (rien n’a été inventé)

- [ ] Logos définitifs des 11 projets (Payload → Projets → Logo)
- [ ] Logo de l’association (Réglages du site), favicon
- [ ] Partenaires : noms, URLs, logos
- [ ] Presse : médias, URLs, logos, titres, dates
- [ ] Réseaux sociaux officiels
- [ ] CTA finaux s’ils diffèrent des prototypes
- [ ] Mentions légales et politique de confidentialité (liens prévus dans le pied de page)
- [ ] Crédit des icônes Streamline Flex Color (CC BY 4.0, « couleurs adaptées ») : à afficher
      sur la page des mentions légales ou de crédits, retiré du pied de page
- [ ] Fournisseur / modèle de traduction IA (`src/lib/translation/provider.ts`)
- [ ] Fournisseur d’envoi du formulaire de contact (`src/lib/contact/delivery.ts`) et destinataire
- [ ] IDs GTM / GA4 ; choix Basic ou Advanced Consent Mode
- [ ] Seuils finaux de rate limiting
- [ ] Typographies AR / HE définitives si IBM Plex Arabic / Hebrew ne conviennent pas
- [ ] Segment d’URL des actualités en AR / HE
- [ ] Domaine canonique : `www` ou apex
- [ ] Nom de quartier du siège social
- [ ] Validation des textes repris des prototypes (hero, association, axes, intros de sections)
- [ ] Validation de la liste des types d’action et des catégories de partenaires
- [ ] Glossaire de traduction (institutions, toponymes, termes judéo-marocains)
- [ ] Politique pour les traductions corrigées à la main (voir §3)
- [ ] Documents PDF réels et leurs métadonnées (titre, type, date, langue). Connus : brochures
      MADEM juin 2016 et juin 2018 ; Le Maroc en Mouvement (Montréal 2017, Séville 2018, Londres
      2019, Alméria 2019). Toute autre brochure : à confirmer par AJM.
- [x] Cloudflare devant `/documents/` : proxy actif, Browser Cache TTL « Respect Existing
      Headers » depuis le 14 décembre 2026 (`docs/DEPLOYMENT.md` §6)

## 6. Validation effectuée (local)

| Contrôle                                                                                                                                                                                                                                | Résultat                                                                      |
| --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------- |
| `pnpm lint`                                                                                                                                                                                                                             | ✅ 0 erreur                                                                   |
| `pnpm typecheck`                                                                                                                                                                                                                        | ✅                                                                            |
| `pnpm test` (unitaires : routes, Lexical dont bloc Programme, contact, embeds, disponibilité, consentement, SEO)                                                                                                                        | ✅ 188 / 188                                                                  |
| `pnpm test:int` (flux de traduction complet sur PostgreSQL)                                                                                                                                                                             | ✅ 11 / 11                                                                    |
| `pnpm build`                                                                                                                                                                                                                            | ✅                                                                            |
| `pnpm test:e2e` (lang/dir ×4, lien d’évitement, sélecteur de langue clavier, menu mobile + Échap, filtre `aria-current` + `noindex`, « Afficher plus » + `noindex` + 404, galerie clavier LTR / RTL, mode sombre ignoré, 404 localisée) | ✅ 42 passés, 6 non applicables (clavier sur mobile, menu mobile sur desktop) |
| Routes et codes HTTP (200 / 308 / 404) FR, EN, AR, HE                                                                                                                                                                                   | ✅                                                                            |
| Metadata article (canonical, hreflang, OG avec repli, JSON-LD NewsArticle + BreadcrumbList + Event)                                                                                                                                     | ✅                                                                            |
| Captures desktop / mobile FR, AR et HE comparées aux prototypes, sans débordement horizontal ni erreur console                                                                                                                          | ✅                                                                            |
| Formulaire : origine 403, trop rapide 400, honeypot, validation 400, sans fournisseur 503, limite 429, taille 413                                                                                                                       | ✅                                                                            |
