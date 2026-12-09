# Cahier des charges consolidé — AJM V1

## Projet

**Association :** Les Amis du Judaïsme Marocain — AJM  
**Domaine :** `ajm-maroc.org`  
**Langue source :** Français  
**Thème :** clair uniquement — dark mode hors scope  

## Objectifs

Le site doit :

- présenter AJM et sa mission ;
- présenter les 11 projets officiels ;
- publier les actualités, événements et actions ;
- relier les publications aux projets ;
- présenter partenaires et médias ;
- gérer le contact ;
- gérer les contenus dans Payload ;
- préparer FR, EN, AR, HE ;
- automatiser la traduction FR → EN/AR/HE ;
- prendre en charge LTR et RTL ;
- fournir SEO technique, Open Graph, AEO, GEO et `llms.txt` ;
- intégrer consentement, GTM, GA4 et cookies ;
- intégrer rate limiting et protections anti-abus ;
- viser accessibilité et performance élevées ;
- conserver un Content Graph interne léger.

## Templates publics

```text
1. /
   Landing institutionnelle

2. /actualites/
   Archive / liste filtrable

3. /actualites/[slug]/
   Article / publication
```

Pas de page publique de projet séparée en V1.

Les projets servent de taxonomie et de filtre :

```text
/actualites/?projet=<slug>
```

Les URLs filtrées ne sont pas automatiquement des pages SEO indexables.

## Landing

Ordre de référence :

```text
Header
Hero
Présentation AJM
Projets AJM
AJM dans la Presse / Ils parlent d’AJM
Dernières nouvelles et événements
Partenaires
Réseaux sociaux
Contact
Footer
```

La landing est codée dans Next.js, pas construite par page builder Payload.

## Header

Doit contenir :

```text
Logo AJM
L'association
Projets
Actualités
Partenaires
Contact
Sélecteur de langue
```

Locales prévues :

```text
FR
EN
AR
HE
```

## CMS

Collections principales :

```text
Users
Posts
Projects
Media
Partners
PressMedia
```

Global :

```text
SiteSettings
```

## Stack

```text
Next.js
Payload CMS
Neon PostgreSQL
Vercel Blob
Vercel
GitHub
Tailwind CSS
Base UI
Cloudflare
Hostinger
```

## Design

```text
Brand       #145DFF
Accent      #FFD528
Headings    Zilla Slab
Body Latin  IBM Plex Sans
Icons       Streamline Flex Color / Iconify
Theme       light only
```

## Traduction

Le français est la source.

```text
FR save
  ↓
job asynchrone
  ↓
EN + AR + HE
```

Le save FR ne doit pas attendre le job de traduction.

## SEO / AEO / GEO

Prévoir :

```text
Metadata
Canonical
Open Graph
Sitemap
robots.txt
hreflang
Organization
Article
BreadcrumbList si pertinent
Event si pertinent
llms.txt
contenu sémantique rendu serveur
liens internes explicites
```

## Infrastructure

```text
Hostinger
  registrar
    ↓
Cloudflare
  DNS / proxy / sécurité / rate limiting
    ↓
Vercel
  Next.js + Payload
    ↓
Neon PostgreSQL
Vercel Blob
```

## Analytics / consentement

```text
Consent UI
  ↓
Consent state stocké
  ↓
GTM
  ↓
GA4
```

Les tags non nécessaires doivent respecter le consentement.

## Hors scope explicite

```text
Dark mode
Page builder
Pages publiques projet dédiées en V1
Exposition publique du Content Graph
Logos/URLs partenaires et presse codés en dur
```

## Références

Le contenu exact, le schéma Payload, le design system, la stratégie SEO et les critères de recette sont détaillés dans les autres fichiers Markdown du pack.
