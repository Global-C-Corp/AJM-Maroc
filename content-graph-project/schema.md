# Schéma des nœuds

Chaque nœud est un fichier Markdown avec un front matter minimal :

```yaml
---
id: project-jewish-days # identifiant stable, unique
title: 'Jewish Days'
type: product # person | product | concept | platform | asset | gap | connection | deliverable | synthesis
entity_kind: project # optionnel (aucun mapping imposé avec Payload)
status: active # libre : active | draft | archived | open | resolved…
locale: fr # fr | en | ar | he
direction: ltr # ltr (fr, en) | rtl (ar, he)
related:
  - '[[projects/madem]]'
---
```

Le corps est libre. Les liens internes utilisent la forme `[[dossier/nom-du-fichier]]`
(projets, publications, personnes, presse, médias, concepts, traductions, lacunes, livrables).

## Lacunes à suivre (exemples)

- projet sans contenu récent
- événement sans article
- publication sans traduction
- publication sans image de partage (OG)
- photo sans légende
- contenu sans relation projet

Exclus sans demande explicite : système lourd de provenance, nœuds « source » obligatoires,
workflow éditorial complexe, mapping rigide AJM, exposition publique.
