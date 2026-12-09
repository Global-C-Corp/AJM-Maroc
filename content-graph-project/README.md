# Content Graph AJM (interne)

Outil interne léger pour **organiser, connecter, détecter et explorer** le contenu AJM
(voir `docs/specs/11_CONTENT_GRAPH.md`).

- Ce dossier **n’est pas publié** : il est hors de `public/`, n’est importé par aucune route
  Next.js et n’est référencé ni dans le sitemap, ni dans `llms.txt`.
- Le site public **ne dépend pas** du Content Graph. Le lien Content Graph ↔ Payload reste
  manuel en V1.
- Ne jamais y placer de secrets, de données personnelles non nécessaires ni d’export de la base.

## Organisation

```text
wiki/
  index.md         point d’entrée
  overview.md      synthèse de l’association
  projects/        un nœud par projet officiel (11)
  concepts/        notions transverses
  assets/          médias de référence (logos, photos…)
  people/          personnes (uniquement sur information fournie par l’AJM)
  press/           retombées presse
  gaps/            lacunes détectées
  connections/     liens notables entre nœuds
  deliverables/    livrables (synthèses, dossiers)
```

Format des nœuds : voir [`schema.md`](./schema.md). Liens internes : `[[dossier/nom]]`.
`graph-data.json` (optionnel) n’est pas généré en V1.
