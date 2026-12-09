# Content Graph AJM

Le Content Graph est un outil interne léger.

Il ne doit pas devenir une dépendance obligatoire du site public.

## Objectifs

```text
organiser
connecter
détecter
explorer
```

## Structure

```text
content-graph-project/
├── README.md
├── schema.md
├── wiki/
│   ├── index.md
│   ├── overview.md
│   ├── projects/
│   ├── concepts/
│   ├── assets/
│   ├── people/
│   ├── press/
│   ├── gaps/
│   ├── connections/
│   └── deliverables/
└── graph-data.json
```

`graph-data.json` est optionnel pour visualisation / traitement.

## Nœuds

Types possibles :

```text
person
product
concept
platform
asset
gap
connection
deliverable
synthesis
```

`entity_kind` reste optionnel.

Pas de mapping obligatoire entre types de nœuds et entités AJM.

## Front matter minimal

```yaml
---
id:
title:
type:
entity_kind:
status:
locale:
direction:
related:
---
```

Corps libre.

## Wikilinks

Utiliser des liens internes lisibles pour relier :

```text
projects
posts
people
press
assets
concepts
translations
gaps
deliverables
```

## Langues

```text
fr LTR
en LTR
ar RTL
he RTL
```

## Gaps

Exemples :

```text
projet sans contenu récent
événement sans article
publication sans traduction
publication sans OG image
photo sans caption
contenu sans relation projet
```

## IA

Peut assister :

```text
création de nœuds
classification
wikilinks
détection de doublons
gaps
connections
clusters
deliverables
translation gaps
OG gaps
synthèses
```

## Exclusions

Ne pas ajouter sans demande :

```text
système lourd de provenance
source nodes obligatoires
workflow éditorial complexe
mapping rigide AJM
exposition publique
```

## Relation au site

```text
AJM Knowledge
  ↓
Content Graph
  ↕
Payload
  ↓
Next.js
  ↓
Public Website
```

Le lien Content Graph ↔ Payload peut rester manuel ou semi-automatique en V1.
