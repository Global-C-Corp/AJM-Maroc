# Critères d’acceptation V1

## Build

- [ ] `build` production réussi.
- [ ] TypeScript sans erreurs.
- [ ] Lint sans erreurs bloquantes.
- [ ] Aucune clé/secrète committée.
- [ ] Dark mode absent.

## Public routes

- [ ] `/` fonctionne.
- [ ] `/actualites/` fonctionne.
- [ ] `/actualites/[slug]/` fonctionne.
- [ ] 404 correct pour article inconnu.
- [ ] query `?projet=` fonctionne sans devenir automatiquement indexable.

## Landing

- [ ] Header responsive.
- [ ] LanguageSelector.
- [ ] Hero.
- [ ] texte institutionnel exact.
- [ ] 11 projets.
- [ ] PressMedia depuis Payload.
- [ ] LatestPosts depuis Payload.
- [ ] Partners depuis Payload.
- [ ] Contact.
- [ ] Footer.

## Payload

- [ ] Users.
- [ ] Posts.
- [ ] Projects.
- [ ] Media.
- [ ] Partners.
- [ ] PressMedia.
- [ ] SiteSettings.
- [ ] Vercel Blob fonctionnel.
- [ ] relations valides.

## Traduction

- [ ] FR source sauvegardé immédiatement.
- [ ] job traduction hors cycle save.
- [ ] EN/AR/HE dans le même contenu localisé.
- [ ] statut par locale.
- [ ] modification FR → translations outdated.
- [ ] anti-loop.
- [ ] `lang` et `dir` corrects.
- [ ] hreflang uniquement si traduction disponible.

## RTL

- [ ] Header.
- [ ] menu.
- [ ] LanguageSelector.
- [ ] ProjectRail.
- [ ] NewsCard.
- [ ] ProjectFilter.
- [ ] Article.
- [ ] Gallery.
- [ ] Contact.
- [ ] Footer.
- [ ] logos/photos non retournés.

## Accessibilité

- [ ] skip link.
- [ ] navigation clavier.
- [ ] focus visible.
- [ ] labels formulaires.
- [ ] erreurs compréhensibles.
- [ ] alt medias.
- [ ] reduced motion.
- [ ] contrastes vérifiés.

## SEO / AEO / GEO

- [ ] title/meta.
- [ ] canonical.
- [ ] Open Graph.
- [ ] sitemap.
- [ ] robots.
- [ ] Organization.
- [ ] Article.
- [ ] BreadcrumbList si pertinent.
- [ ] Event si pertinent.
- [ ] `llms.txt`.
- [ ] liens internes.
- [ ] contenus structurés et rendus serveur.

## Security

- [ ] login Payload protégé.
- [ ] contact rate-limited.
- [ ] endpoints coûteux rate-limited.
- [ ] validation serveur.
- [ ] secrets côté serveur.
- [ ] uploads contrôlés.

## Consent / Analytics

- [ ] Consent UI.
- [ ] préférence mémorisée.
- [ ] modification du consentement possible.
- [ ] GTM configuré.
- [ ] GA4 configuré.
- [ ] tags respectent consentement.

## Performance

- [ ] Server Components par défaut.
- [ ] JS client limité.
- [ ] images optimisées.
- [ ] fonts optimisées.
- [ ] lazy loading adapté.
- [ ] third parties limitées.
- [ ] pas d’animation obligatoire.

## Infrastructure

- [ ] Hostinger registrar.
- [ ] Cloudflare DNS.
- [ ] Vercel production.
- [ ] Neon production.
- [ ] Vercel Blob production.
- [ ] domaine canonique.
- [ ] stratégie de backup documentée.

## Contenus AJM encore à obtenir

- [ ] logos 11 projets.
- [ ] partners logos/URLs.
- [ ] press logos/URLs.
- [ ] réseaux sociaux.
- [ ] mentions légales.
- [ ] politique de confidentialité.
- [ ] provider traduction.
- [ ] provider email.
- [ ] GTM/GA4 IDs.
- [ ] orthographe exacte du quartier du siège.
