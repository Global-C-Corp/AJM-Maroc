# Internationalisation, traduction automatique et RTL

## Locales

```text
fr  LTR  source
en  LTR
ar  RTL
he  RTL
```

## Source éditoriale

Le français est la source de vérité éditoriale initiale.

Workflow :

```text
éditeur AJM
   ↓
contenu FR
   ↓
save immédiat
   ↓
job de traduction
   ↓
EN + AR + HE
```

Le save FR ne doit pas attendre la traduction.

## Champs localisés

### Posts

```text
title
excerpt
richContent
metaTitle
metaDescription
ogTitle
ogDescription
alt
caption
```

### Projects

```text
name
description
```

## Champs partagés

Autant que possible :

```text
slug
project relation
publishedAt
featuredMedia
gallery assets
partners
IDs
```

## RichText

Ne pas traduire le document comme une chaîne plate.

Préserver :

```text
block type
heading level
links
URLs
Media IDs
gallery relations
embed structure
technical metadata
```

Traduire uniquement les nœuds textuels autorisés.

## Glossaire

Prévoir un glossaire configurable couvrant :

```text
AJM
MADEM
Jewish Days
noms de projets
institutions
toponymes
termes judéo-marocains
termes hébraïques
terminologie académique
```

Principes :

```text
ne pas ajouter d’information
ne pas supprimer d’information
préserver noms propres
préserver dates
préserver lieux
préserver liens
préserver citations
respecter le glossaire
```

## Statuts

```text
Source
Translating
Up to date
Outdated
Error
```

Une modification FR doit marquer les traductions précédentes comme obsolètes avant leur rafraîchissement.

## Anti-boucle

L’écriture d’une traduction générée ne doit pas relancer le job.

Utiliser un flag de contexte interne ou mécanisme équivalent.

## Language selector

Le sélecteur doit :

- montrer la locale courante ;
- montrer seulement comme lien les traductions réellement disponibles ;
- permettre d’afficher les locales prévues comme indisponibles si le design le prévoit ;
- conserver l’équivalent de page lorsque possible ;
- revenir à une landing de locale uniquement selon une règle explicitement définie, pas silencieusement.

## HTML

```html
<html lang="fr" dir="ltr">
<html lang="en" dir="ltr">
<html lang="ar" dir="rtl">
<html lang="he" dir="rtl">
```

## CSS

Utiliser des propriétés logiques.

Tester les composants listés dans `04_UI_WIREFRAMES.md`.

## Slugs

V1 :

```text
FR /actualites/article-x
EN /en/news/article-x
AR /ar/.../article-x
HE /he/.../article-x
```

Le slug peut être partagé.

Ne pas localiser les slugs automatiquement sans décision AJM.
