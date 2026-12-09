# Déploiement

Cible : **Vercel** (Next.js + Payload) · **Neon PostgreSQL** · **Vercel Blob** · DNS **Cloudflare**
(registrar Hostinger) · code **GitHub**. Aucune de ces ressources n’a été créée : chaque étape
ci-dessous est à réaliser (ou à valider) par l’AJM.

## 1. Environnements

| Environnement | Base                      | Médias                   | Remarque                                              |
| ------------- | ------------------------- | ------------------------ | ----------------------------------------------------- |
| local         | PostgreSQL local          | disque (`./media`)       | `TRANSLATION_PROVIDER=pseudo`, `CONTACT_DELIVERY=log` |
| preview       | branche Neon dédiée       | store Blob de preview    | jamais la base de production                          |
| production    | Neon (branche principale) | store Blob de production |                                                       |

## 2. Variables d’environnement (Vercel → Settings → Environment Variables)

| Variable                                 | Obligatoire        | Description                                                                                                   |
| ---------------------------------------- | ------------------ | ------------------------------------------------------------------------------------------------------------- |
| `DATABASE_URL`                           | oui                | Chaîne Neon (pooled), distincte par environnement                                                             |
| `PAYLOAD_SECRET`                         | oui                | `openssl rand -hex 32` ; le build échoue en production sans elle                                              |
| `NEXT_PUBLIC_SITE_URL`                   | oui                | URL canonique sans slash final (TODO(AJM) : `https://ajm-maroc.org` ou `www`)                                 |
| `BLOB_READ_WRITE_TOKEN`                  | oui (prod/preview) | Créé automatiquement en liant un store Vercel Blob au projet                                                  |
| `CRON_SECRET`                            | oui                | Secret du cron Vercel (envoyé en `Authorization: Bearer`)                                                     |
| `TRANSLATION_PROVIDER`                   | non                | TODO(AJM). Vide : aucune traduction automatique (statut « erreur » explicite, le FR s’enregistre normalement) |
| `CONTACT_DELIVERY` / `CONTACT_RECIPIENT` | non                | TODO(AJM). Vide : le formulaire répond « indisponible » et invite à écrire par e-mail                         |
| `TRUST_CLOUDFLARE`                       | non                | `true` uniquement si tout le trafic passe par le proxy Cloudflare (voir §6)                                   |
| `NEXT_PUBLIC_GTM_ID`                     | non                | Sinon : Réglages du site → Mesure d’audience                                                                  |

Les clés des futurs fournisseurs (traduction, e-mail) seront ajoutées ici, jamais dans le dépôt
ni dans un champ Payload public.

## 3. Build et migrations

- Commande de build Vercel : `pnpm build:deploy` (= `payload migrate` puis `next build`).
- Le schéma est versionné dans `src/migrations/`. Après toute modification de collection :
  `pnpm migrate:create`, relire, committer. Ne jamais modifier la production à la main.
- Le build n’accède pas à la base pour générer les pages : elles sont rendues à la demande puis
  mises en cache (ISR) et invalidées par les hooks Payload (`revalidateTag`).
- Premier déploiement : `pnpm seed` (11 projets + coordonnées) depuis un poste pointant sur la base
  de production, puis création du premier compte dans `/admin`.

## 4. Cron (traductions)

`vercel.json` déclare `GET /api/payload-jobs/run?queue=translation&limit=20` une fois par jour
(compatible avec tous les plans Vercel). Les traductions sont normalement traitées juste après
l’enregistrement (`after()`), le cron n’est qu’un filet de sécurité. Sur un plan Pro, passer à
`*/10 * * * *`. L’endpoint refuse toute requête sans `CRON_SECRET` (comparaison à temps constant)
ou session admin.

## 5. Médias (Vercel Blob)

Le plugin `@payloadcms/storage-vercel-blob` est actif dès que `BLOB_READ_WRITE_TOKEN` existe
(upload direct client → Blob, adapté à la limite de taille des fonctions Vercel). Formats acceptés :
JPEG, PNG, WebP, AVIF, GIF, MP4, WebM (SVG refusé : risque XSS). Taille max 25 Mo.

## 6. Cloudflare / DNS

- Hostinger reste registrar ; nameservers → Cloudflare ; enregistrements vers Vercel.
- Démarrer en **DNS only** (nuage gris) : Vercel gère TLS et cache. `TRUST_CLOUDFLARE=false`.
- Si le proxy Cloudflare est activé : tester admin, uploads, cron et formulaire, puis
  `TRUST_CLOUDFLARE=true` (l’IP client est lue dans `cf-connecting-ip`). Attention : l’URL
  `*.vercel.app` contourne Cloudflare ; protéger le déploiement (Vercel Deployment Protection)
  pour que cet en-tête ne puisse pas être forgé.
- Une seule forme canonique (`www` ou apex), l’autre redirigée en 308 (TODO(AJM)).

## 7. Sauvegardes et restauration (à définir avant la mise en production)

- Neon : vérifier la fenêtre de restauration (point-in-time) du plan ; tester une restauration sur
  une branche.
- Blob : pas de sauvegarde native ; prévoir un export périodique des fichiers.
- Conserver l’inventaire des variables d’environnement (sans les valeurs) dans ce document.

## 8. Vérifications après déploiement

`/`, `/en`, `/ar`, `/he`, `/actualites`, un article, `/admin` (connexion), upload d’une image,
`/sitemap.xml`, `/robots.txt` (indexation autorisée seulement en production), `/llms.txt`,
balises canonical / hreflang / Open Graph, déclenchement du cron, formulaire de contact.
