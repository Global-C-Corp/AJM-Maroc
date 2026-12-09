# Infrastructure et déploiement

## Domaine

```text
ajm-maroc.org
```

Registrar :

```text
Hostinger
```

DNS / proxy :

```text
Cloudflare
```

Application :

```text
Vercel
```

Database :

```text
Neon PostgreSQL
```

Media :

```text
Vercel Blob
```

Code :

```text
GitHub
```

## Flux DNS

```text
Hostinger
  registrar
    ↓
nameservers Cloudflare
    ↓
Cloudflare authoritative DNS
    ↓
Vercel
```

Ne pas déplacer le registrar uniquement pour gérer Cloudflare.

## Environnements

Prévoir au minimum :

```text
local
preview
production
```

Éviter de mélanger la base de production avec les previews.

## Variables d’environnement

Catégories :

```text
DATABASE_URL
PAYLOAD_SECRET
BLOB configuration
NEXT_PUBLIC_SITE_URL
GTM ID si choisi par env
GA4 config si nécessaire
translation provider keys
email provider keys
webhook secrets
```

Les noms exacts peuvent suivre les conventions des SDK choisis.

## Migrations

Les changements de schéma DB doivent être versionnés.

Ne pas modifier la production manuellement sans migration lorsque Payload/DB l’exige.

## Media

Les fichiers Payload doivent utiliser Vercel Blob.

Prévoir :

```text
alt
caption
credit
```

## Cloudflare

Utilisations prévues :

```text
DNS
proxy lorsque compatible
edge security
rate limiting
```

Tester les webhooks / admin Payload / uploads avec la configuration proxy retenue.

## Vercel

Déployer Next.js + Payload selon la stratégie compatible avec les versions utilisées.

Valider en production :

```text
build
routes
Payload admin
DB
Blob uploads
webhooks
metadata
sitemap
robots
llms.txt
```

## GitHub

Recommandations :

```text
main = production-ready
feature branches / PRs
CI lint + typecheck + build
secrets hors repo
```

## Backups / restauration

Définir avant production :

```text
backup Neon
stratégie restauration DB
gestion des médias Blob
documentation des variables d’environnement
```

## Domaine canonique

Une seule forme canonique doit être choisie (`www` ou apex) et l’autre redirigée.

`TODO(AJM)` : confirmer la préférence si elle n’est pas déterminée par le déploiement.
