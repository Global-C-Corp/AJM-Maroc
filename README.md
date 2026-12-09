# AJM — ajm-maroc.org

Site de l’association **Les Amis du Judaïsme Marocain (AJM)** : Next.js (App Router) +
Payload CMS, PostgreSQL (Neon), médias Vercel Blob, déploiement Vercel.

- Spécifications : [`docs/specs/`](docs/specs/) (01 → 13) et [`CLAUDE.md`](CLAUDE.md)
- État d’implémentation, décisions et TODO(AJM) : [`docs/IMPLEMENTATION_NOTES.md`](docs/IMPLEMENTATION_NOTES.md)
- Déploiement (Vercel, Neon, Blob, Cloudflare) : [`docs/DEPLOYMENT.md`](docs/DEPLOYMENT.md)
- Cookies et consentement : [`docs/COOKIES.md`](docs/COOKIES.md)
- Content Graph interne (non publié) : [`content-graph-project/`](content-graph-project/)

## Démarrage local

Prérequis : Node 22+, pnpm 10, PostgreSQL local.

```bash
cp .env.example .env   # puis renseigner DATABASE_URL, PAYLOAD_SECRET…
pnpm install
pnpm migrate           # applique les migrations Payload
pnpm seed              # 11 projets + coordonnées (idempotent)
pnpm seed -- --demo    # optionnel : publications « [Démo] » (refusé en production)
pnpm dev               # http://localhost:3000 — admin : /admin
```

En local, `TRANSLATION_PROVIDER=pseudo` simule la traduction (préfixes `[EN]`, `[AR]`, `[HE]`)
et `CONTACT_DELIVERY=log` journalise les demandes de contact sans envoi.

## Routes publiques

| Locale | Accueil | Actualités           | Article                     |
| ------ | ------- | -------------------- | --------------------------- |
| FR     | `/`     | `/actualites`        | `/actualites/<slug>`        |
| EN     | `/en`   | `/en/news`           | `/en/news/<slug>`           |
| AR     | `/ar`   | `/ar/actualites` (*) | `/ar/actualites/<slug>` (*) |
| HE     | `/he`   | `/he/actualites` (*) | `/he/actualites/<slug>` (*) |

(*) Segment à valider par l’AJM. Filtre : `?projet=<slug>` (non indexé). Également :
`/sitemap.xml`, `/robots.txt`, `/llms.txt`, `/{en,ar,he}/llms.txt`.

## Scripts

| Commande                                     | Rôle                                                                            |
| -------------------------------------------- | ------------------------------------------------------------------------------- |
| `pnpm lint`                                  | ESLint (dont règle RTL : pas de `ml-/mr-/pl-/pr-/left-/right-`, pas de `dark:`) |
| `pnpm typecheck`                             | TypeScript                                                                      |
| `pnpm test`                                  | tests unitaires (Vitest)                                                        |
| `pnpm test:int`                              | intégration : flux de traduction (base locale requise)                          |
| `pnpm test:e2e`                              | Playwright (serveur lancé sur `:3000`, données de démo)                         |
| `pnpm build`                                 | build de production                                                             |
| `pnpm build:deploy`                          | migrations + build (commande de build Vercel)                                   |
| `pnpm migrate:create`                        | nouvelle migration après modification du schéma Payload                         |
| `pnpm generate:types` / `generate:importmap` | types Payload / import map de l’admin                                           |

## Crédits

Icônes : [Streamline Flex](https://www.streamlinehq.com/icons/flex) (CC BY 4.0), crédit affiché
dans le pied de page.
