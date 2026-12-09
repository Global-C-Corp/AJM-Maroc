# SEO, AEO, GEO et llms.txt

## Objectif

Mettre en place une base technique solide pour :

```text
SEO  → moteurs de recherche
AEO  → moteurs de réponse
GEO  → systèmes génératifs / AI search
```

Ces axes partagent une même base :

```text
contenu original
structure sémantique
HTML serveur
URLs stables
entités explicites
metadata cohérentes
liens internes
performance
accessibilité
```

## Metadata

Chaque page indexable doit avoir selon pertinence :

```text
title
meta description
canonical
robots directives
Open Graph
hreflang
structured data
```

## Open Graph

Champs :

```text
og:title
og:description
og:image
og:url
og:locale
```

Fallback article :

```text
ogTitle
→ metaTitle
→ title
```

```text
ogDescription
→ metaDescription
→ excerpt
```

```text
ogImage
→ featuredMedia
→ defaultOgImage
```

Image cible :

```text
1200 × 630
```

## Structured Data

Utiliser uniquement si cohérent avec le contenu visible :

```text
Organization
Article
BreadcrumbList
Event
```

Ne pas fabriquer un Event si l’article ne décrit pas réellement un événement structurable.

## Sitemap

Inclure :

```text
homepage
archive actualités
posts publiés
versions linguistiques publiées
```

Ne pas inclure automatiquement :

```text
/actualites/?projet=...
```

## robots.txt

Définir explicitement la politique de crawl.

Ne jamais exposer :

```text
Payload admin privé
endpoints sensibles
Content Graph interne
secrets
```

## Hreflang

Émettre uniquement une locale réellement disponible.

Ne pas déclarer de traduction vide ou en erreur.

## AEO

Favoriser :

```text
H1/H2/H3 descriptifs
dates explicites
lieux explicites
noms complets
résumés clairs
paragraphes autonomes
listes structurées
liens descriptifs
```

Ne pas ajouter des FAQs artificielles uniquement pour AEO.

## GEO

Favoriser :

```text
contenu AJM original
projets bien nommés
relations Post ↔ Project
dates / lieux
contexte historique fourni
attribution et crédits
médias décrits
cohérence multilingue
URLs canoniques
liens internes
```

Ne pas produire des centaines de pages faibles pour cibler des modèles.

## Entités

Maintenir la cohérence des noms entre :

```text
contenu
Payload
metadata
Open Graph
structured data
Content Graph
llms.txt
```

## `/llms.txt`

Publier :

```text
https://ajm-maroc.org/llms.txt
```

Le fichier est un complément. Il ne remplace pas :

```text
robots.txt
sitemap.xml
HTML
structured data
SEO
```

### Génération

Générer depuis les contenus publiés :

```text
SiteSettings
Projects actifs
Posts publiés
routes principales
locales disponibles
```

Ne pas maintenir manuellement une copie divergente.

### Contenu minimal

```markdown
# Association Les Amis du Judaïsme Marocain — AJM

> Présentation concise.

## Association
- [Accueil](...)

## Projets
- ...

## Publications
- [Actualités](...)

## Languages
- Français
- English
- العربية
- עברית
```

## llms localisés

Prévoir à terme si utile :

```text
/llms.txt
/en/llms.txt
/ar/llms.txt
/he/llms.txt
```

Chaque fichier ne doit référencer que les contenus disponibles dans la locale.

## Migration ancien site

Chaque ancienne URL doit être classée :

```text
301 vers équivalent
conserver
410
```

Ne pas rediriger toutes les anciennes URLs vers la homepage.

## Monitoring

Prévoir :

```text
Google Search Console
GA4
logs applicatifs utiles
```

Les métriques de recherche doivent être interprétées séparément des métriques analytics.
