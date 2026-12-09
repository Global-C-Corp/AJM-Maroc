# Payload CMS — schéma final de travail

## Collections

```text
Users
Posts
Projects
Media
Partners
PressMedia
```

## Global

```text
SiteSettings
```

---

# Users

Utiliser l’auth Payload.

Prévoir les contrôles de tentatives de connexion disponibles dans la version utilisée.

Ne pas construire un RBAC complexe non demandé.

Si plusieurs rôles deviennent nécessaires, les ajouter plus tard avec validation AJM.

---

# Media

Champs :

```text
file
alt          localized si pertinent
caption      localized si pertinent
credit
```

Stockage :

```text
Vercel Blob
```

Le média peut être réutilisé entre plusieurs contenus.

---

# Projects

Champs :

```text
name             localized
slug             unique
description      localized
logo             relationship Media
active           boolean
order            number
```

Les champs textuels source sont saisis en français puis traduits automatiquement.

Le slug est partagé entre locales dans la première version.

## 11 projets

Les données initiales sont fournies dans `09_CONTENT.md`.

---

# Posts

## Identity

```text
title            localized
slug
status
publishedAt
updatedAt
```

## Classification

```text
project          relationship Projects
location?
actionType?
```

## Intro

```text
excerpt          localized
featuredMedia?   relationship Media
```

## Content

```text
richContent      localized
```

## Media

```text
gallery?         relationships Media[]
```

## Attribution

```text
publisher
author?
contributors?
partners?        relationship Partners[]
credits?
```

## SEO

```text
metaTitle?       localized
metaDescription? localized
noIndex          boolean
```

## Open Graph

```text
ogTitle?         localized
ogDescription?   localized
ogImage?         relationship Media
```

## Translation status

Prévoir un état par locale ou une structure équivalente :

```text
source
translating
up-to-date
outdated
error
```

Ne pas dupliquer un Post complet par langue.

---

# Partners

```text
name
logo        Media
url
order
active
```

Les partenaires seront ajoutés après développement via Payload.

---

# PressMedia

```text
name
logo             Media
url
articleTitle?
publicationDate?
mediaType?
order
active
```

Les logos et URLs seront ajoutés après développement via Payload.

Ne pas mélanger automatiquement partenaires et médias.

---

# SiteSettings

Peut gérer :

```text
siteName
organizationName
organizationLogo
socialProfiles

homeMetaTitle
homeMetaDescription
homeOgImage

newsMetaTitle
newsMetaDescription

defaultOgImage
defaultPublisher

gtmId
ga4Configuration si nécessaire
```

Ne pas stocker de secret dans un champ public.

---

# RichText

Il s’agit d’un éditeur structuré, pas d’un page builder.

Nœuds autorisés :

```text
paragraph
H2
H3
ordered list
unordered list
link
image
gallery
quote
video
embed
```

La traduction doit préserver la structure et traduire uniquement les parties textuelles.

---

# Hooks / jobs

## Publication

Lors d’une publication / mise à jour :

```text
revalidate relevant page
revalidate archive
revalidate homepage si LatestPosts impacté
```

## Traduction

Concept :

```text
source FR saved
  ↓
enqueue translation job
  ↓
translate EN/AR/HE
  ↓
write localized fields
```

Utiliser un contexte ou flag empêchant la boucle :

```text
skipTranslation
```

ou équivalent.

## Validation

- slug unique ;
- relations valides ;
- alt text lorsque requis ;
- dates cohérentes ;
- ne pas publier une traduction vide comme alternative `hreflang`.

---

# Admin UX

L’administration doit permettre à AJM de :

```text
créer un article FR
choisir un projet
ajouter image / galerie
renseigner SEO / OG
publier
voir état des traductions
ajouter Partners
ajouter PressMedia
ordonner Projects / Partners / PressMedia
activer / désactiver des entrées
```
