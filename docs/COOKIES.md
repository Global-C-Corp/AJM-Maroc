# Cookies et consentement

Le site respecte le consentement **avant** tout déclenchement de tag de mesure ou marketing
(Google Consent Mode v2, signaux refusés par défaut).

## Inventaire

| Cookie / stockage                                            | Émetteur                            | Finalité                                                                               | Durée                   | Consentement                                                 |
| ------------------------------------------------------------ | ----------------------------------- | -------------------------------------------------------------------------------------- | ----------------------- | ------------------------------------------------------------ |
| `ajm_consent`                                                | ajm-maroc.org                       | Mémoriser le choix de consentement (version, mesure d’audience, marketing, horodatage) | 182 jours               | Nécessaire (exempté)                                         |
| `payload-token`                                              | ajm-maroc.org (`/admin` uniquement) | Session des éditeurs connectés à l’administration                                      | 8 h                     | Nécessaire (exempté)                                         |
| `_ga`, `_ga_<ID>`                                            | Google Analytics 4 via GTM          | Mesure d’audience                                                                      | selon configuration GA4 | **Mesure d’audience**                                        |
| Cookies YouTube / Vimeo / Google Maps / SoundCloud / Spotify | Plateformes tierces                 | Lecture d’un contenu intégré                                                           | selon la plateforme     | Chargés uniquement **après clic** sur « Charger le contenu » |

Aucun cookie marketing n’est utilisé à ce jour (catégorie prévue, désactivée par défaut).

## Fonctionnement

- Sans identifiant GTM (Réglages du site → Mesure d’audience, ou `NEXT_PUBLIC_GTM_ID`) :
  aucun tag, aucun bandeau ; le lien « Gérer les cookies » reste disponible dans le pied de page.
- Avec un identifiant GTM :
  - un script inline pose les valeurs par défaut `denied` (Consent Mode v2) avant tout tag ;
  - **mode Basic** (par défaut) : GTM n’est chargé qu’après acceptation de la mesure d’audience ;
  - **mode Advanced** : GTM est chargé avec les signaux refusés (pings sans cookie), puis mis à jour
    selon le choix. TODO(AJM) : choix final Basic / Advanced.
- Le bandeau propose « Tout accepter », « Tout refuser » et « Personnaliser » au même niveau.
- Le choix est modifiable à tout moment (« Gérer les cookies »).

TODO(AJM) : politique de confidentialité et mentions légales (textes à fournir), IDs GTM / GA4.
