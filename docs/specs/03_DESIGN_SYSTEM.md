# Design System AJM V1

## Principe

Architecture :

```text
Global tokens
  ↓
Semantic tokens
  ↓
AJM component tokens
  ↓
AJM components
```

Les composants utilisent les tokens sémantiques, pas les couleurs raw partout.

## Dark mode

**Hors scope.**

Interdits dans l’implémentation V1 :

```text
color-scheme: dark
light-dark(...)
data-theme="dark"
theme switcher
tokens de thème sombre
```

Les prototypes HTML contiennent encore certains de ces éléments : ils doivent être supprimés lors de l’implémentation.

## Palette de marque

```css
--color-blue-ribbon-50: #edf5ff;
--color-blue-ribbon-100: #d7e8ff;
--color-blue-ribbon-200: #b9d8ff;
--color-blue-ribbon-300: #88c0ff;
--color-blue-ribbon-400: #509eff;
--color-blue-ribbon-500: #2879ff;
--color-blue-ribbon-600: #145dff;
--color-blue-ribbon-700: #0a44eb;
--color-blue-ribbon-800: #0f38be;
--color-blue-ribbon-900: #133495;
--color-blue-ribbon-950: #11225a;
--color-accent: #ffd528;
```

Couleur principale :

```text
#145DFF
```

Accent :

```text
#FFD528
```

## Palette neutre de travail

```css
--neutral-0:   #ffffff;
--neutral-50:  #f6f8fc;
--neutral-100: #eef1f7;
--neutral-200: #dfe4ee;
--neutral-500: #6b7590;
--neutral-600: #525b74;
--neutral-800: #262c3d;
--neutral-900: #171b27;
--neutral-950: #0d1019;
```

## Tokens sémantiques V1

```css
:root {
  --color-bg: #ffffff;
  --color-bg-subtle: #edf5ff;
  --color-bg-muted: #f6f8fc;
  --color-surface: #ffffff;

  --color-fg: #171b27;
  --color-fg-muted: #525b74;
  --color-border: #dfe4ee;

  --color-brand: #145dff;
  --color-brand-hover: #0a44eb;
  --color-brand-strong: #0f38be;

  --color-on-brand: #ffffff;
  --color-on-brand-muted: #d7e8ff;

  --color-accent: #ffd528;
  --color-on-accent: #11225a;

  --color-focus: #11225a;
  --color-deep: #11225a;
}
```

Sur fond de marque, le focus peut utiliser l’accent jaune.

## Typographie

### Latin

```text
Display / headings  Zilla Slab
Body / UI           IBM Plex Sans
```

Échelle cible :

```text
Display XL     64/68   700
Display L      52/58   700
H1             44/49   700
H2             36/41   700
H3             24/29   600

Body L         18/29   400
Body           17/27   400
Body S         15/23   400
Label          14/20   500
Button         16/20   600
```

Utiliser `clamp()` sur les gros titres afin de gérer la fluidité responsive.

### Arabe / hébreu

Ne pas supposer qu’une police latine couvre correctement ces scripts.

Prévoir un token de police par script. Les choix définitifs AR/HE restent `TODO(AJM)`.

## Spacing

Base 4 px :

```text
4
8
12
16
20
24
32
40
48
64
80
96
```

Sections principales :

```text
padding-block: clamp(52px, 6vw, 96px)
```

Container principal :

```text
max-width: 1240px
```

## Radius

```text
S  4px
M  8px
L  14px
```

## Focus

```css
:focus-visible {
  outline: 3px solid var(--color-focus);
  outline-offset: 3px;
}
```

Le focus doit rester visible sur tous les fonds.

## Motion

Respect obligatoire :

```css
@media (prefers-reduced-motion: reduce) {
  /* désactiver / réduire les animations non essentielles */
}
```

Ne pas rendre une interaction dépendante d’une animation.

## RTL

Utiliser :

```css
margin-inline
padding-inline
inset-inline
border-inline
text-align: start
text-align: end
```

Éviter dans les layouts structurels :

```css
margin-left
margin-right
padding-left
padding-right
left
right
```

Les icônes directionnelles peuvent être inversées :

```css
[dir="rtl"] .directional-icon {
  transform: scaleX(-1);
}
```

Ne pas inverser automatiquement :

```text
logo AJM
logos projets
logos partenaires
logos médias
photos
vidéos
documents historiques
```

## Tailwind

Tailwind est le moteur de styling.

Règle :

```text
tokens CSS → utilitaires Tailwind → composants AJM
```

Éviter les valeurs arbitraires répétées qui court-circuitent le design system.

## Base UI

Base UI sert aux primitives interactives, par exemple :

```text
Dialog
Popover
Select
Menu
Checkbox si pertinent
Lightbox / modal primitives
```

Le style reste entièrement AJM.

## Iconographie

Utiliser :

```text
Streamline Flex Color
via Iconify
```

Référence choisie par AJM :

```text
https://icon-sets.iconify.design/streamline-flex-color/
```

Respecter la licence et l’attribution requise par le set.

## Composants V1

```text
AJMButton
AJMLink
AJMIcon
Header
MobileMenu
LanguageSelector
Hero
ProjectCard
ProjectRail
NewsCard
ProjectFilter
PressMediaItem
PressMediaStrip
PartnerLogo
FormField
Select
Checkbox
ContactForm
Breadcrumb
ArticleHeader
RichContent
Gallery
Lightbox
ArticleBrief
RelatedPosts
Footer
CookieConsent
```

## États

Chaque composant interactif doit gérer selon pertinence :

```text
default
hover
focus-visible
active
selected
disabled
loading
error
success
empty
```
