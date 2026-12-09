# Architecture applicative

## Vue générale

```text
Browser
   ↓
Cloudflare
   ↓
Vercel
   ↓
Next.js App Router + Payload CMS
   ├── Neon PostgreSQL
   ├── Vercel Blob
   ├── Translation jobs
   └── Third-party integrations
```

## Organisation recommandée

```text
ajm-maroc/
├── CLAUDE.md
├── src/
│   ├── app/
│   │   ├── (public)/
│   │   ├── (payload)/
│   │   ├── api/
│   │   └── ...
│   ├── collections/
│   ├── globals/
│   ├── components/
│   │   ├── ui/
│   │   ├── layout/
│   │   ├── home/
│   │   ├── news/
│   │   └── article/
│   ├── lib/
│   │   ├── i18n/
│   │   ├── seo/
│   │   ├── consent/
│   │   ├── rate-limit/
│   │   └── translation/
│   └── payload.config.ts
├── migrations/
├── public/
├── content-graph-project/
└── package.json
```

Adapter la structure aux conventions des versions stables de Next.js/Payload utilisées, sans casser la séparation logique.

## Rendering

Principe :

```text
Server Components → défaut
Client Components → interaction uniquement
```

Exemples Client Components justifiés :

- menu mobile ;
- LanguageSelector interactif ;
- ProjectFilter ;
- PressMediaStrip si animation/interaction ;
- Gallery / Lightbox ;
- Consent UI ;
- contrôles nécessitant Base UI.

Les données de contenu doivent autant que possible être récupérées côté serveur.

## Routes

### Français

```text
/
/actualites/
/actualites/[slug]/
```

### Prévision multilingue

```text
/en/
/en/news/
/en/news/[slug]/

/ar/...
/he/...
```

Les conventions exactes AR/HE restent à finaliser. Ne pas inventer de segments traduits définitifs avant validation.

## Landing

La landing est une composition Next.js stable, avec certaines données Payload injectées.

Hard-coded structure :

```text
Header
Hero
Association
ProjectShowcase
PressMediaStrip
LatestPosts
Partners
Social
Contact
Footer
```

Données Payload possibles :

```text
Projects
PressMedia
Latest Posts
Partners
SiteSettings
```

## Data boundaries

- `Posts`, `Projects`, `Partners`, `PressMedia`, `Media` → Payload.
- configuration institutionnelle globale → `SiteSettings`.
- contenu de structure de landing → code Next.js.
- secrets → variables d’environnement / secret store, jamais champs publics.
- Content Graph → fichiers internes, hors API publique.

## API / mutations

Tout endpoint public qui écrit ou déclenche une opération coûteuse doit prévoir :

```text
validation
rate limiting
anti-abus
erreurs structurées
journalisation minimale
```

Endpoints typiques :

```text
contact
translation trigger
webhooks
autres POST publics
```

## Cache et invalidation

Prévoir une stratégie cohérente pour :

- homepage ;
- liste d’actualités ;
- pages article ;
- projets ;
- PressMedia ;
- Partners.

Les mutations Payload doivent invalider/revalider uniquement les surfaces concernées.

## Erreurs

Prévoir :

```text
404 publication inconnue
404 locale inexistante
état vide d’un projet
erreur de traduction
erreur média
erreur de formulaire
fallback OG image
```

Ne jamais afficher une section vide à cause d’un champ optionnel absent.
