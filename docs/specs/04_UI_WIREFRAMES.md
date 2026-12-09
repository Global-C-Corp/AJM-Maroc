# UI / Wireframes validés

Les trois prototypes HTML sont la référence UX actuelle.

```text
AJM landing page.html
AJM actualités.html
AJM article page.html
```

Ils sont déjà responsive et comportent une logique LTR/RTL de démonstration.

## Correction commune obligatoire

1. Supprimer toute logique dark mode.
2. Utiliser le texte institutionnel exact de `09_CONTENT.md`.
3. Remplacer les contenus placeholders par les données Payload.
4. Ne pas transformer les prototypes en source de données.
5. Conserver l’accessibilité déjà prévue : skip link, focus visible, reduced motion, labels.

---

# 1. Landing `/`

Structure :

```text
Header
Hero
Association
Projects rail
Press strip
Latest news
Partners
Social
Contact
Footer
```

## Header

Desktop :

```text
Logo
Navigation principale
Language selector
```

Mobile :

```text
Logo
Language selector
Menu
```

Le Language Selector présente les locales et leur disponibilité réelle.

## Hero

Référence visuelle :

- bande de marque bleue ;
- titre principal ;
- introduction ;
- deux CTA ;
- motif architectural / arcade inspiré du patrimoine marocain.

Le motif est décoratif et ne doit pas empêcher performance ou accessibilité.

## Association

Présente :

```text
texte institutionnel
axes AJM
```

Le texte doit être exactement celui de `09_CONTENT.md`.

## Projects

11 projets sur rail horizontal responsive.

Chaque item :

```text
logo
name
description courte
lien vers /actualites/?projet=<slug>
```

Les logos définitifs restent `TODO(AJM)`.

## Presse

`PressMediaStrip`

Source :

```text
Payload PressMedia
```

Desktop :

```text
défilement horizontal continu possible
pause hover
pause focus
```

Mobile :

```text
touch
scroll / animation adaptée
```

Respect `prefers-reduced-motion`.

## Latest Posts

Source :

```text
Payload Posts
```

Réutiliser le même modèle `NewsCard` que l’archive lorsque possible.

## Partners

Source :

```text
Payload Partners
```

Ne pas coder de logos en dur.

## Contact

Deux zones :

```text
coordonnées
formulaire
```

Responsive en une colonne sur petits écrans.

---

# 2. Actualités `/actualites/`

Structure :

```text
Header
Breadcrumb
Intro / stats
ProjectFilter sticky
Posts
Load more / pagination
Footer
```

## ProjectFilter

Les 11 projets doivent être disponibles.

États :

```text
all
selected
zero-results
focus
```

URL UX :

```text
/actualites/?projet=<slug>
```

Le filtre ne crée pas automatiquement une page SEO indexée.

## Cards

Le prototype utilise :

```text
tag projet
date
lieu optionnel
titre
excerpt
image
```

Le premier élément peut bénéficier d’un layout plus large sur desktop.

## État vide

Afficher une explication et une action vers toutes les actualités.

---

# 3. Article `/actualites/[slug]/`

Structure :

```text
Header
Breadcrumb
Project chip
Title
Facts
Language availability
Featured media
Lead / content
ArticleBrief
RichContent
Media / Gallery
Attribution
RelatedPosts
Footer
```

## Article header

Peut afficher :

```text
project
title
event dates
location
publication date
available locale
```

Ne pas afficher de ligne vide si une information manque.

## Layout desktop

Référence :

```text
content column
+
sticky "En bref" aside
```

## Layout mobile

Une seule colonne.

Le panneau `En bref` passe dans le flux.

## RichContent

Support attendu :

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

## Gallery

Prévoir lightbox accessible.

## RelatedPosts

Priorité :

```text
same project
explicit relations
editorial fallback
```

---

# Validation RTL

Tester au minimum :

```text
Header
MobileMenu
LanguageSelector
Hero
ProjectRail
NewsCard
ProjectFilter
PressMediaStrip
ArticleHeader
RichContent
Gallery
RelatedPosts
Contact
Footer
```

Les flèches directionnelles peuvent être retournées. Les logos et photos ne sont pas miroir.
