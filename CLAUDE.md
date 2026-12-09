# CLAUDE.md — Instructions de construction du site AJM

## Mission

Construire le site `ajm-maroc.org` conformément aux fichiers Markdown de ce dossier.

> Les fichiers de spécification `01_*.md` à `13_*.md` sont rangés dans `docs/specs/`.
> L’état d’implémentation et les décisions techniques sont tenus dans `docs/IMPLEMENTATION_NOTES.md`.

Le résultat attendu est une application **Next.js + Payload CMS** prête à être déployée sur Vercel, avec Neon PostgreSQL et Vercel Blob.

## Règles impératives

1. Lire tous les fichiers `01_*.md` à `13_*.md` avant de modifier l’architecture.
2. Ne pas créer de page builder pour la landing.
3. Utiliser **Server Components par défaut**. Ajouter un Client Component uniquement lorsqu’une interaction navigateur le nécessite.
4. Utiliser **Tailwind CSS** pour le styling et **Base UI** pour les primitives interactives lorsque pertinent.
5. Le site est **light theme uniquement**. Ne pas implémenter de dark mode, theme switcher, `light-dark()`, ni tokens de thème sombre.
6. Utiliser les propriétés CSS logiques et rendre l’architecture compatible RTL dès le départ.
7. Utiliser **Zilla Slab** pour les titres latins et **IBM Plex Sans** pour le corps latin.
8. Utiliser l’iconographie **Streamline Flex Color via Iconify** en respectant les obligations de licence / attribution.
9. Utiliser les couleurs AJM définies dans `03_DESIGN_SYSTEM.md`.
10. Les données éditoriales dynamiques doivent venir de Payload ; ne pas coder en dur partenaires/presse/articles.
11. Ne pas inventer les logos, URLs partenaires/presse, réseaux sociaux, mentions légales, provider de traduction ou provider email.
12. Ne pas bloquer l’enregistrement français sur une traduction IA.
13. Ne jamais relancer une traduction à cause de l’écriture d’une traduction générée.
14. Ne pas indexer automatiquement les URLs de filtres `?projet=...`.
15. Ne pas exposer le Content Graph interne publiquement.
16. Ajouter rate limiting et contrôles anti-abus aux endpoints sensibles.
17. Respecter le consentement avant le déclenchement des tags analytics/marketing.
18. Ne pas exposer de secret dans Payload public, dans le client ou dans le repository.

## Stack figée

```text
Frontend / App Router     Next.js
CMS                       Payload CMS
Styling                   Tailwind CSS
Interactive primitives    Base UI
Database                  Neon PostgreSQL
Media                     Vercel Blob
Hosting                   Vercel
Registrar                 Hostinger
DNS / proxy / edge        Cloudflare
Repository                GitHub
Analytics                 Google Tag Manager + Google Analytics 4
Icons                     Streamline Flex Color / Iconify
```

Utiliser des versions stables et compatibles au moment de l’implémentation. Ne pas figer arbitrairement une version obsolète dans ces spécifications.

## Routes publiques V1

```text
/
 /actualites/
 /actualites/[slug]/
```

Routes multilingues prévues :

```text
FR  /
EN  /en/
AR  /ar/
HE  /he/
```

Les routes exactes AR/HE pour les actualités peuvent suivre la même structure technique que la langue cible, sans inventer de traduction de segment tant que la convention n’a pas été validée.

## Source de vérité UX

Utiliser les trois prototypes HTML comme référence :

```text
AJM landing page.html
AJM actualités.html
AJM article page.html
```

Corrections obligatoires :

```text
texte institutionnel exact → 09_CONTENT.md
dark mode                  → supprimer
contenus placeholders      → remplacer par Payload
logos placeholders         → remplacer quand les assets sont fournis
```

## Définition de terminé

Une fonctionnalité n’est terminée que si :

- elle fonctionne en desktop et mobile ;
- le clavier fonctionne ;
- le focus visible est présent ;
- `prefers-reduced-motion` est respecté ;
- le composant fonctionne en `dir=ltr` et `dir=rtl` lorsque pertinent ;
- les champs optionnels ne créent pas de zones vides ;
- les erreurs et états vides sont traités ;
- les données dynamiques ne sont pas dupliquées en dur ;
- les metadata, canonical et structured data sont cohérents pour les pages indexables.

## TODO qui ne doivent pas être inventés

```text
TODO(AJM): logos définitifs des 11 projets
TODO(AJM): URLs et logos Partners
TODO(AJM): URLs et logos PressMedia
TODO(AJM): réseaux sociaux
TODO(AJM): CTA finaux si différents des prototypes
TODO(AJM): mentions légales
TODO(AJM): politique de confidentialité
TODO(AJM): provider / modèle de traduction IA
TODO(AJM): provider d’envoi du formulaire de contact
TODO(AJM): IDs GTM / GA4
TODO(AJM): seuils finaux de rate limiting
TODO(AJM): Basic ou Advanced Consent Mode
TODO(AJM): typographies AR/HE définitives si Zilla Slab / IBM Plex ne couvrent pas le besoin
```

## Validation avant livraison

Exécuter au minimum :

```text
lint
typecheck
tests disponibles
build production
vérification des routes
vérification des metadata
vérification responsive
vérification clavier
vérification LTR / RTL
vérification sans dark mode
```
