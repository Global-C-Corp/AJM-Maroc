# Notes d’implémentation

État au 9 décembre 2026. Référence : `docs/specs/01 → 13` et `CLAUDE.md`.

## 1. Stack retenue (versions stables au moment de l’implémentation)

Next.js 16.4 (App Router, Turbopack) · React 19.2 · Payload 3.95 (`@payloadcms/db-postgres`,
`storage-vercel-blob`, `richtext-lexical`) · Tailwind CSS 4 · Base UI 1.9 · Zod 4 ·
Vitest 4 · Playwright 1.63 · icônes `@iconify-json/streamline-flex-color`.

## 2. État par périmètre

| Périmètre                                                                                                              | État                                    |
| ---------------------------------------------------------------------------------------------------------------------- | --------------------------------------- |
| Collections Payload : Users, Posts, Projects, Media, Partners, PressMedia ; global SiteSettings                        | ✅                                      |
| Seed idempotent : 11 projets (textes exacts 09_CONTENT), coordonnées                                                   | ✅                                      |
| Landing (hero, association, projets, presse, dernières actus, partenaires, réseaux, contact)                           | ✅                                      |
| Archive actualités (filtre projet sticky, pagination, états vides, 404 projet inconnu)                                 | ✅                                      |
| Article (en-tête, « En bref » sticky, contenu riche, galerie + visionneuse, vidéos/embeds au clic, attribution, liées) | ✅                                      |
| Routage FR / EN / AR / HE, `lang` + `dir`, RTL (propriétés logiques, règle ESLint)                                     | ✅                                      |
| Traduction asynchrone FR → EN / AR / HE (statuts, anti-boucle, obsolescence)                                           | ✅ (fournisseur réel : TODO)            |
| SEO : metadata, canonical, hreflang (locales disponibles), Open Graph, JSON-LD, sitemap, robots, llms.txt              | ✅                                      |
| Sécurité : en-têtes, CSP, rate limiting, anti-spam, verrouillage de compte                                             | ✅                                      |
| Consentement + GTM / GA4 (Consent Mode v2)                                                                             | ✅ (IDs : TODO)                         |
| Formulaire de contact                                                                                                  | ✅ côté site — envoi : TODO fournisseur |
| Content Graph interne (squelette)                                                                                      | ✅                                      |
| Déploiement Vercel / Neon / Blob / Cloudflare                                                                          | ⏳ non réalisé (voir `DEPLOYMENT.md`)   |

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
- `not-found` est un Client Component léger (locale via `useParams`) : Next.js joint `not-found` à
  chaque route du segment ; un composant serveur utilisant `headers()` rendait toutes les pages
  dynamiques. Conséquence : la page 404 a un en-tête simplifié (logotype + liens), sans le menu
  complet.
- Les URLs de médias renvoyées par Payload (absolues) sont ramenées en chemins relatifs pour
  `next/image` ; le point focal Payload est appliqué au recadrage.

### Routage

- `src/proxy.ts` (ex-middleware) : FR sans préfixe ; `/fr/*` → 308 vers `/*` ; slash final → 308 ;
  `/en/news/*` réécrit vers le dossier interne `actualites` ; `/en/actualites/*` → 404 (une seule
  URL publique par contenu). Slug partagé entre langues (V1).
- AR / HE : segment `actualites` conservé, aucune traduction de segment inventée (TODO(AJM)).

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
- Icônes Streamline Flex Color (31 icônes extraites, `scripts/generate-icons.ts`) ; le jeu gratuit
  ne contient ni flèches ni chevrons : glyphes au trait dessinés localement. Crédit CC BY 4.0 dans
  le pied de page.
- Sections optionnelles vides (presse, partenaires, réseaux sociaux) : non rendues, ni leurs ancres
  de navigation ; pas de double espacement entre deux sections de même fond.

## 4. Écarts et points d’attention

- **Prototypes HTML** (`AJM landing page.html`, `AJM actualités.html`, `AJM article page.html`)
  cités dans `CLAUDE.md` : **non fournis** dans le dossier reçu. L’interface suit les wireframes
  (04) et le design system (03). À comparer dès réception.
- Texte institutionnel repris **à l’identique**, coquille « péservation » comprise (à corriger
  uniquement sur instruction AJM).
- Adresse du siège social : quartier reçu corrompu (« Youssou a »), conservé tel quel en base mais
  **non affiché** (`headOfficeConfirmed = false`) jusqu’à validation.
- Titre du hero et texte institutionnel : pas de traduction validée → affichés en français avec
  `lang="fr"` sur EN / AR / HE.
- Libellés d’interface EN / AR / HE : à relire par des locuteurs natifs.
- Logo : aucun fourni → logotype typographique « AJM » ; image de partage par défaut
  `public/og-default.png` typographique (`scripts/generate-og-default.ts`). Pas de favicon.
- Données de démonstration (`pnpm seed -- --demo`) : titres préfixés « [Démo] », refusées en
  production.

## 5. TODO(AJM) — informations à fournir (rien n’a été inventé)

- [ ] Logos définitifs des 11 projets (Payload → Projets → Logo)
- [ ] Logo de l’association (Réglages du site), favicon
- [ ] Partenaires : noms, URLs, logos
- [ ] Presse : médias, URLs, logos, titres, dates
- [ ] Réseaux sociaux officiels
- [ ] CTA finaux s’ils diffèrent des prototypes
- [ ] Mentions légales et politique de confidentialité (liens prévus dans le pied de page)
- [ ] Fournisseur / modèle de traduction IA (`src/lib/translation/provider.ts`)
- [ ] Fournisseur d’envoi du formulaire de contact (`src/lib/contact/delivery.ts`) et destinataire
- [ ] IDs GTM / GA4 ; choix Basic ou Advanced Consent Mode
- [ ] Seuils finaux de rate limiting
- [ ] Typographies AR / HE définitives si IBM Plex Arabic / Hebrew ne conviennent pas
- [ ] Segment d’URL des actualités en AR / HE
- [ ] Domaine canonique : `www` ou apex
- [ ] Nom de quartier du siège social
- [ ] Validation des libellés courts des axes de l’association et de la liste des types d’action
- [ ] Glossaire de traduction (institutions, toponymes, termes judéo-marocains)
- [ ] Politique pour les traductions corrigées à la main (voir §3)

## 6. Validation effectuée (local)

| Contrôle                                                                                                                                                                                           | Résultat                                                                      |
| -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------- |
| `pnpm lint`                                                                                                                                                                                        | ✅ 0 erreur                                                                   |
| `pnpm typecheck`                                                                                                                                                                                   | ✅                                                                            |
| `pnpm test` (unitaires : routes, Lexical, contact, embeds, disponibilité, consentement, SEO)                                                                                                       | ✅ 31 / 31                                                                    |
| `pnpm test:int` (flux de traduction complet sur PostgreSQL)                                                                                                                                        | ✅ 6 / 6                                                                      |
| `pnpm build`                                                                                                                                                                                       | ✅                                                                            |
| `pnpm test:e2e` (lang/dir ×4, lien d’évitement, sélecteur de langue clavier, menu mobile + Échap, filtre `aria-current` + `noindex`, galerie clavier LTR / RTL, mode sombre ignoré, 404 localisée) | ✅ 21 passés, 5 non applicables (clavier sur mobile, menu mobile sur desktop) |
| Routes et codes HTTP (200 / 308 / 404) FR, EN, AR, HE                                                                                                                                              | ✅                                                                            |
| Metadata article (canonical, hreflang, OG avec repli, JSON-LD NewsArticle + BreadcrumbList + Event)                                                                                                | ✅                                                                            |
| Captures desktop / mobile FR et AR, sans débordement horizontal ni erreur console                                                                                                                  | ✅                                                                            |
| Formulaire : origine 403, trop rapide 400, honeypot, validation 400, sans fournisseur 503, limite 429, taille 413                                                                                  | ✅                                                                            |
