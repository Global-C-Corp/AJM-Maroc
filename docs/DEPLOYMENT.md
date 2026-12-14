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
| `NEXT_PUBLIC_SITE_URL`                   | oui (production)   | URL canonique sans slash final (TODO(AJM) : `https://ajm-maroc.org` ou `www`). Preview : laisser vide         |
| `BLOB_READ_WRITE_TOKEN`                  | oui (prod/preview) | Créé automatiquement en liant un store Vercel Blob au projet                                                  |
| `CRON_SECRET`                            | oui                | Secret du cron Vercel (envoyé en `Authorization: Bearer`)                                                     |
| `TRANSLATION_PROVIDER`                   | non                | TODO(AJM). Vide : aucune traduction automatique (statut « erreur » explicite, le FR s’enregistre normalement) |
| `CONTACT_DELIVERY` / `CONTACT_RECIPIENT` | non                | TODO(AJM). Vide : le formulaire répond « indisponible » et invite à écrire par e-mail                         |
| `TRUST_CLOUDFLARE`                       | non                | `true` uniquement si tout le trafic passe par le proxy Cloudflare (voir §6)                                   |
| `NEXT_PUBLIC_GTM_ID`                     | non                | Sinon : Réglages du site → Mesure d’audience                                                                  |
| `SEED_ON_DEPLOY`                         | non                | `1` : 11 projets + coordonnées au build ; `demo` : + publications « [Démo] » (previews seulement)             |
| `ALLOW_PSEUDO_TRANSLATION`               | non                | Preview seulement, avec `TRANSLATION_PROVIDER=pseudo` : faux textes EN/AR/HE pour relire la mise en page      |

Les clés des futurs fournisseurs (traduction, e-mail) seront ajoutées ici, jamais dans le dépôt
ni dans un champ Payload public.

## 3. Build et migrations

- Build Vercel : le script `vercel-build` de `package.json` lance `pnpm build:deploy`
  (= `payload migrate`, seed si `SEED_ON_DEPLOY`, puis `next build`). Aucune commande à saisir dans
  le tableau de bord ; une surcharge « Build Command » éventuelle doit rester `pnpm build:deploy`.
- Le schéma est versionné dans `src/migrations/`. Après toute modification de collection :
  `pnpm migrate:create`, relire, committer. Ne jamais modifier la production à la main.
- Le build n’accède pas à la base pour générer les pages : elles sont rendues à la demande puis
  mises en cache (ISR) et invalidées par les hooks Payload (`revalidateTag`).
- Premier déploiement : `SEED_ON_DEPLOY=1` le temps d’un build (ou `pnpm seed` depuis un poste
  pointant sur la base), puis création du premier compte dans `/admin`.

## 3 bis. Preview Vercel (branche de développement)

1. Importer `Global-C-Corp/AJM-Maroc` dans Vercel. Framework : **Next.js** (la commande de build
   vient du script `vercel-build`).
2. Storage → **Neon** (région Frankfurt, sans branche par preview) relié au projet pour
   **Preview** uniquement → crée `DATABASE_URL`.
3. Storage → **Blob** (accès public) relié pour **Preview** uniquement → crée `BLOB_READ_WRITE_TOKEN`.
4. Settings → Environment Variables, environnement **Preview** : `PAYLOAD_SECRET` (aléatoire,
   « Sensitive »), `SEED_ON_DEPLOY=demo` ; facultatif : `TRANSLATION_PROVIDER=pseudo` et
   `ALLOW_PSEUDO_TRANSLATION=1`. Ne pas définir `NEXT_PUBLIC_SITE_URL` (URL de branche automatique).
5. Déployer la branche, ouvrir `/admin` et créer immédiatement le premier compte.

Les fonctions tournent en `fra1` (`vercel.json`) : choisir la même région pour Neon. Les previews
sont protégées par l’authentification Vercel et envoient `noindex` (robots.txt `Disallow: /`).

## 4. Cron (traductions)

`vercel.json` déclare `GET /api/payload-jobs/run?queue=translation&limit=20` une fois par jour
(compatible avec tous les plans Vercel). Les traductions sont normalement traitées juste après
l’enregistrement (`after()`), le cron n’est qu’un filet de sécurité. Sur un plan Pro, passer à
`*/10 * * * *`. L’endpoint refuse toute requête sans `CRON_SECRET` (comparaison à temps constant)
ou session admin.

## 5. Médias (Vercel Blob)

Le plugin `@payloadcms/storage-vercel-blob` est actif dès que `BLOB_READ_WRITE_TOKEN` existe
(upload direct client → Blob, adapté à la limite de taille des fonctions Vercel). Formats acceptés :
JPEG, PNG, WebP, AVIF, GIF, MP4, WebM et PDF (SVG refusé : risque XSS). Taille max 25 Mo.
Les PDF sont servis au public uniquement par `/documents/<nom public>.pdf`, jamais par l’URL
Blob.

## 6. Cloudflare / DNS

- Hostinger reste registrar ; nameservers → Cloudflare ; enregistrements vers Vercel.
- Démarrer en **DNS only** (nuage gris) : Vercel gère TLS et cache. `TRUST_CLOUDFLARE=false`.
- Si le proxy Cloudflare est activé : tester admin, uploads, cron et formulaire, puis
  `TRUST_CLOUDFLARE=true` (l’IP client est lue dans `cf-connecting-ip`). Attention : l’URL
  `*.vercel.app` contourne Cloudflare ; protéger le déploiement (Vercel Deployment Protection)
  pour que cet en-tête ne puisse pas être forgé.
- Une seule forme canonique (`www` ou apex), l’autre redirigée en 308 (TODO(AJM)).
- État constaté le 14 décembre 2026 : proxy Cloudflare **actif** sur `ajm-maroc.org` (réponses
  `server: cloudflare`, en-tête `cf-cache-status`) ; `www` redirige en 308 vers l’apex.

### Cache Cloudflare (zone `ajm-maroc.org`)

Le site fixe lui-même la durée de cache de chaque réponse (`Cache-Control`). Cloudflare doit la
respecter :

| Réglage (Caching → Configuration) | Valeur                       | API                          |
| --------------------------------- | ---------------------------- | ---------------------------- |
| Browser Cache TTL                 | **Respect Existing Headers** | `browser_cache_ttl` = `0`    |
| Caching Level                     | Standard (inchangé)          | `cache_level` = `aggressive` |
| Page Rules / Cache Rules          | aucune                       | —                            |

- Changé le 14 décembre 2026 : Browser Cache TTL valait 4 heures (`14400`). Avec le niveau
  Standard, une URL à extension statique (`.pdf`) est traitée comme un fichier statique et le
  TTL de zone remplaçait le `max-age` du site : une 404 de `/documents/` et un PDF retiré ou
  remplacé restaient 4 h dans le navigateur au lieu de 0 s et 5 min.
- Ne pas ajouter de règle « Cache Everything » ni de Browser TTL sur les pages ou sur
  `/documents/` : les pages et les PDF changent à la publication dans Payload.
- Vérification : les en-têtes doivent être identiques via Cloudflare et en direct sur Vercel.

  ```bash
  for u in /documents/ajm-inexistant-2026.pdf / /projets/madem/; do
    echo "$u"
    curl -sI "https://ajm-maroc.org$u" | grep -i '^cache-control'
    curl -sI "https://ajm-maroc.vercel.app$u" | grep -i '^cache-control'
  done
  ```

  Attendu : `public, max-age=0` pour la 404 de document, `public, max-age=0, must-revalidate`
  pour les pages ; `/_next/static/…` garde `public,max-age=31536000,immutable`.

- Retrait urgent d’un PDF : le détacher ou dépublier la page dans Payload, puis purger l’URL
  `https://ajm-maroc.org/documents/<nom>.pdf` dans Vercel (cache jusqu’à 1 h) et dans
  Cloudflare (Caching → Configuration → Purge Cache → Custom Purge ; cache jusqu’à 5 min).

## 7. Sauvegardes et restauration (à définir avant la mise en production)

- Neon : vérifier la fenêtre de restauration (point-in-time) du plan ; tester une restauration sur
  une branche.
- Blob : pas de sauvegarde native ; prévoir un export périodique des fichiers.
- Conserver l’inventaire des variables d’environnement (sans les valeurs) dans ce document.

## 8. Vérifications après déploiement

`/`, `/en`, `/ar`, `/he`, `/actualites`, un article, `/admin` (connexion), upload d’une image,
`/sitemap.xml`, `/robots.txt` (indexation autorisée seulement en production), `/llms.txt`,
balises canonical / hreflang / Open Graph, déclenchement du cron, formulaire de contact,
`/documents/ajm-inexistant-2026.pdf` (404 texte, `X-Robots-Tag: noindex`), en-têtes de cache
identiques via Cloudflare et `*.vercel.app` (§6).
