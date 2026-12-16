# Audit des redirections WordPress — 2026-12-16

## Périmètre
- Export versionné `docs/migration/wordpress-export.csv` : 35 permaliens (18 FR, 17 EN).
- Table `src/lib/seo/legacy-redirects.ts` : 32 destinations 301 prévues et 3 contenus 410 (3256, 3302, 4354). Aucun permalien de cet export absent.
- Sources externes : résultats historiques pour `https://ajm-maroc.org/en/our-activities/`, `https://ajm-maroc.org/embed/` et `https://ajm-maroc.org/conditions-generales-d-utilisation-cgu/`. Le statut HTTP actuel de ces trois URL n'a pas pu être mesuré. L'export d'articles n'est pas un inventaire exhaustif de WordPress.

## Changements proposés
| Source | Statut attendu | Cible |
| --- | --- | --- |
| /en/our-activities/ | 301 | /en/news/ (FR si EN non public) |
| /embed/ | 301 | / |
| /en/embed/ (variante préventive) | 301 | /en/ (FR si EN non public) |
| Permalien connu + embed/ | 301 ou 410 | Même décision que le permalien |
| /fr/ + ancien permalien FR | 301 | Destination finale sans 308 préalable |
| /fr/?p=ID et /en/?p=ID | 301 ou 410 | Même décision que /?p=ID, ID connu seulement |

Les routes modernes AR/HE ne doivent pas être capturées par la règle historique des flux. Les alias et les paramètres de pagination obsolètes ne sont pas propagés sur les redirections d'archives ou d'accueil. Les paramètres des permaliens d'articles restent régis par la politique existante.

## Points non corrigés volontairement
- CGU historiques : aucune destination juridique équivalente confirmée. CLAUDE.md et docs/COOKIES.md demandent des textes juridiques AJM. Restaurer ou valider une cible avant de décider du statut ; ne pas rediriger vers l'accueil.
- Les 140 URL distinctes sous /wp-content/ retrouvées dans le contenu brut du CSV (y compris variantes de taille) nécessitent un inventaire média et une correspondance réelle avec les nouveaux fichiers. Aucun 301 générique vers un média sans preuve d'équivalence.
- Les articles EN peuvent suivre une chaîne 301 puis 307 vers FR si une traduction n'est pas encore relue. Politique D4/D5 conservée : ne pas remplacer par une 301 permanente vers FR sans décision éditoriale.
- Les archives historiques générales (/category/, /tag/, /author/, /feed/, etc.) gardent la politique D-06. Vérifier dans Search Console et les journaux les éventuelles URL orphelines, notamment les pages, médias et liens courts à ID inconnu. Ne pas inventer de slugs.
- La règle existante des flux reste large pour les chemins FR/EN ; la restreindre exige l'inventaire historique des flux.

## Validation avant fusion
```sh
pnpm exec vitest run tests/unit/legacy-redirects.test.ts
pnpm lint
pnpm typecheck
```
Puis vérifier sur une preview isolée les statuts 301/410, les en-têtes Location et X-Robots-Tag, et les destinations réellement servies (200, ou 307 explicitement attendu pour traduction manquante). Le test du proxy ne vérifie pas à lui seul le matcher Next.js ni les réponses finales de Payload.
Ne pas fusionner si les tests échouent. Les tests Vitest n'ont pas été exécutés localement dans cette session (GitHub non résolvable depuis le runtime).
