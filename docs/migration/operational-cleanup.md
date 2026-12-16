# Retrait des dépendances à l’ancien site — revue avant production

## Périmètre

- Retirer du prochain état de main l'export éditorial intégral et l'ancien rapport ; garder 35 permaliens (18 FR, 17 EN), 32 redirections 301, trois 410, les tests et le routage.
- Aucun changement de logique du proxy, aucune suppression d'article, projet, média, traduction, table ou historique Git.
- Avant fusion : conserver une copie privée de l'export original (commit `3c30a4b8124e995bf2faa883ffb971009fd72a36`), vérifier sa lisibilité et ses droits d'accès. L'historique Git n'est pas une archive privée.
- La purge de l'historique, des anciens déploiements et des sauvegardes est une opération distincte à autoriser explicitement.

## Neon / Payload

L'audit en lecture seule de 15 tables de contenu a identifié une référence dans posts_locales : « La 3é édition des Jewish Days Of Tangier 2023 », slug la-3e-edition-des-jewish-days-of-tangier-2023, vidéo JDOT-VIDEO-OPTIMISED.mp4 sous /wp-content/uploads/2024/03/. Ne pas retirer le lien sans original validé. Récupérer le fichier dans les archives AJM, contrôler MIME et lecture, importer en Media via Payload (Vercel Blob), renseigner alt/crédit FR, remplacer le lien dans le contenu riche via Payload (hooks et cache). Tester sur preview et branche Neon isolée, puis vérifier l'article et ses versions. Pas de traduction en masse avant finalisation du contenu FR.

## Vercel / DNS

Projet ajm--maroc : domaine vérifié ajm-maroc.org, www redirige en 308 vers l'apex ; DNS Cloudflare, aucune mauvaise configuration signalée par Vercel à la revue. Hostinger est mentionné comme registrar dans les spécifications : ne pas résilier le domaine, toucher aux DNS/MX ou certificats sans vérification. Ancien hébergement et registrar sont distincts. Aucune suppression Blob, déploiement, branche Neon ou configuration dans cette PR.

## SEO

- Conserver les routes de compatibilité et leurs destinations ; 410 pour IDs 3256, 3302, 4354.
- EN non publiée : 301 puis 307 vers FR possible ; conserver la politique linguistique.
- CGU : restaurer une page juridique équivalente avant de choisir une destination.
- 140 références média distinctes repérées dans l'export historique, variantes comprises : ne prouvent pas 140 dépendances actives. Inventorier les originaux avant suppression/redirection.
- Vérifier statuts, destinations et en-têtes sur preview isolée, puis production après approbation. Examiner Search Console avant de retirer d'autres routes.

## Gates

- [ ] Archive privée vérifiée.
- [ ] pnpm exec vitest run tests/unit/legacy-redirects.test.ts
- [ ] pnpm lint et pnpm typecheck
- [ ] Preview isolée : aucune régression de contenu/routage.
- [ ] Revue et approbation de la PR avant fusion.
- [ ] Phase médias : importer, tester, remplacer la vidéo via Payload puis contrôler les références.
- [ ] Ancien hébergement : inventaire et sauvegarde avant résiliation distincte ; préserver registrar et e-mail.
