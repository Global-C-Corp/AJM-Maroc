# Revue sécurité — H1, H3, M2, L1 (16 décembre 2026)

## Changements

- H1 : création/suppression des comptes réservée au rôle admin ; mise à jour admin ou compte propre (requêtes en masse limitées par filtre id). Le champ role reste protégé. Les scripts Local API de confiance gardent overrideAccess. Bootstrap : utiliser le seed admin existant avec les variables sécurisées, pas un compte éditeur.
- H3 : sharp 0.35.6 (version déjà résolue pour Next.js dans le lockfile). Avis GHSA-wq5f-xc86-pv6w / CVE-2026-96889, correction à partir de 0.35.5. Les anciennes entrées sharp et libvips non référencées sont retirées. CI doit confirmer l'installation figée et pnpm audit --prod doit être relancé.
- M2 : lecture anonyme Media limitée aux non-PDF et aux fichiers joints à un projet actif ou un article publié. Même critère que la route documents existante. Les métadonnées des PDF publics restent peuplables ; aucun accès global contourné pour le rendu des pages. La route documents conserve sa politique. Les utilisateurs authentifiés gardent la médiathèque.
- L1 : maxDepth 3. Les lectures de pages principales observées utilisent depth 0–2. La règle de débit Cloudflare est distincte.

## Stockage (lecture seule)

Configuration existante : adaptateur vercelBlobStorage avec clientUploads et URL Payload ; statBlob lit par head puis fetch de meta.url sans jeton. Neon contient 10 médias, dont un PDF (id 9), joint à un projet actif, URL de type route Payload. Aucun URL Blob public ou privé observé dans media.url. Cela ne prouve pas la confidentialité du blob sous-jacent. Les métadonnées du projet Vercel consultées ne donnent pas le mode du store. Vérifier dans Storage Vercel : type public/private, accès direct non authentifié sur un PDF de test, contrôle d'accès /api/media/file, puis planifier une séparation/migration vers stockage privé si nécessaire. Ne pas supprimer ni déplacer des objets de production sans revue. Un URL public connu contourne les règles Payload ; ne pas y déposer de documents confidentiels.

## Vérification

- Tests unitaires : rôles, filtres de masse, filtrage PDF, mise en cache par requête.
- Tests intégration : comptes admin/rédacteur (Local API overrideAccess false), accès PDF publié/brouillon et rendu relationnel, profondeur.
- Avant fusion : CI complet, pnpm audit --prod, REST PATCH via deux comptes de test dans preview isolée, REST GET media et fichier brouillon (403/404), contrôle documents publiés et direct Blob.
- Ne pas confondre protection de l'API et confidentialité du stockage. Aucune modification Neon/Vercel en production.

Sources : https://github.com/advisories/GHSA-wq5f-xc86-pv6w ; https://payloadcms.com/docs/production/preventing-abuse ; https://vercel.com/docs/vercel-blob/security
