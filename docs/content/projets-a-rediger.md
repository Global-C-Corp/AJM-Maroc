# Pages projet — informations à fournir par AJM

Mission D-06. Une page par projet : `/projets/<slug>/`. Une page n’est **indexée** que si la grille
des 5 critères est remplie (barre latérale « Indexation » de la fiche projet dans l’admin) :

1. **Identité** : nom, définition de 40 à 70 mots, slug.
2. **Preuves** : au moins une étape datée liée à un article publié ou à une source ; chaque chiffre
   clé avec sa source (nom, lien, date) ; au moins une source ; lieux (séries d’événements, cours).
3. **Valeur propre AJM** : case « valeur propre AJM » cochée par AJM ; corps avec au moins un
   intertitre H2.
4. **Entité** : au moins un article publié rattaché au projet.
5. **Langue relue** : date de relecture humaine (et, hors français, relue après la dernière
   modification du texte français).

Tant qu’un critère manque, la page est affichée mais `noindex`. Aucun texte n’est rédigé à la place
d’AJM : un champ reste vide tant qu’AJM n’a pas fourni d’information vérifiée.

Les 10 autres projets sont saisis depuis le classeur AJM `docs/content/AJM_pages_projets_par_feuille.xlsx` (une
feuille par projet ; contenu : `src/content/projectPages.ts`, appliqué par `pnpm seed:projects`).
Règles de reprise : texte mot pour mot ; **non repris** car adressés à l’équipe et non aux
lecteurs : lignes « TODO AJM », consignes (« La page doit… », « … avant indexation »), mentions « à
confirmer » ; étapes sans date ; chiffres et sources dont la preuve est un document interne sans
lien public (brochure, PDF, « source interne »). Le détail figure ci-dessous, projet par projet.

## Ordre de publication souhaité

1. Jewish Days — contenu complet saisi (§8.2), en attente de validation AJM.
2. Le Maroc aujourd’hui et demain (MADEM)
3. Le Maroc en Mouvement
4. Coopération pour projets éducatifs
5. Coopération académique internationale

Les 6 autres projets restent `noindex` jusqu’à matière vérifiée suffisante. Les noms et l’ordre
d’affichage du site restent ceux de 09_CONTENT (décision D2 ; la mission écrivait « Le Maroc
aujourd’hui et demain — MADEM »).

## Questions communes à chaque projet

- **Définition** : une phrase autonome de 40 à 70 mots (qui porte le projet, ce qu’il fait, où,
  depuis quand). Faits vérifiables uniquement.
- **Début** : mois et année de lancement.
- **Lieux** : villes et pays.
- **Partenaires** : nom, rôle dans le projet, période ; logo et site web officiels (sinon le
  partenaire reste hors de la section « Partenaires » de l’accueil).
- **Chiffres clés** : valeur, libellé, source (nom, lien ou article AJM, date de la source).
- **Sources** : liens vers comptes rendus AJM, articles de presse, documents institutionnels ou
  académiques (titre, éditeur, date).
- **Étapes** : actions datées (date, lieu, titre, résumé) et l’article AJM correspondant.
- **Responsable de la page** : membre AJM (compte admin, nom, fonction, courte biographie).
- **Relecture** : qui relit et valide le texte français, puis l’anglais.

## Par projet

### 1. Jewish Days — `jewish-days` (série d’événements)

Saisi mot pour mot depuis le contenu validé : définition, faits (depuis mars 2022 ; Tanger, Asilah,
Agadir ; « 3 jours, ouverts au public »), corps (5 sections), 3 étapes, 4 chiffres clés, 5 sources,
5 partenaires, 4 entrées presse.

À faire / confirmer :

- [ ] Cocher « valeur propre AJM » (onglet Validation) après relecture.
- [ ] Renseigner la date de relecture FR.
- [ ] Rattachement à confirmer : `journees-juives-dagadir` (article WordPress 2858).
- [ ] Lier les étapes aux articles une fois les articles WordPress importés (relancer
      `pnpm seed:projects` complète les liens manquants sans rien écraser).
- [ ] Prochaine édition : dates, ville, lien d’annonce (bloc « À annoncer » en attendant).
- [ ] Partenaires (Fondation Lorin, ministère de la Jeunesse, de la Culture et de la
      Communication, mairie de Tanger, Communauté israélite de Tanger, Conseil régional) : logo,
      site officiel, catégorie — créés inactifs, sans URL ni logo.
- [ ] Presse : jour de publication de l’article Le360 (août 2023) et de l’article High Atlas
      Foundation (2022).
- [ ] Responsable de la page.

Articles rattachés : `jewish-days-of-tangier`, `la-3e-edition-des-jewish-days-of-tangier-2023`,
`journees-juives-dagadir` ⚠.

### 2. Le Maroc aujourd’hui et demain (MADEM) — `madem` (programme, brouillon avancé)

Saisi : définition (59 mots), meta title et description, villes (2018 et 2019), public, format,
corps (5 sections), 2 étapes (juin 2018, juin 2019), 1 partenaire, projets voisins.

Non repris :

- paragraphe « Historique documenté » (aucun champ ; contenu repris dans le corps et les étapes) ;
- étape « Avant 2018 » (pas de date) ; phrase « Ces résultats restent attribués… » (consigne) ;
- chiffres clés (≈ 20 participants 2019 ; 25–40 ans et ≈ 20 participants prévus en 2022) et
  sources (brochure 2018, récit 2019 en PDF, présentation 2022) : documents internes sans lien
  public. À publier (Médias ou article AJM) pour pouvoir les citer ;
- partenaires « AJM (anciennement A.A.M.J.M.) » (organisatrice, pas partenaire) et « organismes
  visités » (pas une entité nommée).

À valider (classeur AJM) :

- [ ] Date officielle de lancement de MADEM.
- [ ] L’édition annoncée pour juin 2022 a-t-elle eu lieu ?
- [ ] Dates et sources des deux expériences antérieures à 2018. Indice : l’ancien site contient
      l’article `juin-2016-le-maroc-aujourdhui-et-demain` (une édition de juin 2016 ?).
- [ ] Étape 2018 reliée à l’article `juin-2018-le-maroc-aujourdhui-et-demain` (lien déduit du
      titre ; la feuille cite la brochure).
- [ ] Couverture presse et partenaires officiels par édition.
- [ ] Responsable éditorial AJM.

### 3. Le Maroc en Mouvement — `maroc-en-mouvement` (programme, brouillon avancé)

Saisi : définition (52 mots), meta, depuis octobre 2012, 9 villes, public, format, thèmes
(« Au programme »), corps (5 sections, intervenants 2023 en liste), 3 étapes (mai 2023),
5 partenaires, projets voisins.

Non repris : étape « Depuis octobre 2012 » (pas de date d’édition) ; chiffres clés et sources
(brochures 2023 sans lien public) ; note de contrôle « seven events » (décompte à valider).

À valider (classeur AJM) :

- [ ] Nombre exact d’éditions depuis 2012 (les brochures écrivent « seven events » mais
      énumèrent Lyon et Londres deux fois).
- [ ] Dates exactes des éditions antérieures. Indice : articles de l’ancien site
      `2017-le-maroc-en-mouvement-montreal`, `2018-le-maroc-en-mouvement-seville`,
      `2019-le-maroc-en-mouvement-londres`, `2019-le-maroc-en-mouvement-almeria`.
- [ ] URL des articles AJM correspondants ; rôle exact de chaque partenaire par édition.
- [ ] Responsable éditorial AJM.

### 4. Coopération pour projets éducatifs — `projets-educatifs` (programme, brouillon)

Saisi : définition (51 mots), meta, public, corps (4 sections), 3 étapes (2021 ; juin 2023 ;
août 2023, avec source TelQuel), chiffre « 15 guides formés » (presse Le360 / TelQuel),
2 sources presse, 1 partenaire, projets voisins.

Non repris : lieux « Marrakech, Tanger, Asilah — rattachements à confirmer » ; étape « 2023, Tanger
et Asilah » (rattachement à confirmer) ; partenaire « École de tourisme de l’Université de Haïfa »
(rôle à confirmer) ; résumés d’étape qui n’étaient que des consignes ; phrases de consigne du corps.

À valider (classeur AJM) :

- [ ] Date officielle de lancement ; convention et rôle exact du ministère de l’Éducation nationale.
- [ ] Rattachement des actions de juin et août 2023 (articles 2901 et 2737 ⚠).
- [ ] Détails du séminaire Tanger–Asilah ; responsable éditorial AJM.

### 5. Coopération académique internationale — `cooperation-academique` (programme, brouillon)

Saisi : définition (55 mots), meta, public, format, corps (2 sections), étape « 2021–2022 »
(article `2021-2022-cooperation-universitaire-internationale`), projets voisins.

Non repris : section « Quels résultats doivent être présentés ? » (consignes) ; action d’octobre
2024 avec des étudiants américains (rattachement à confirmer, article 4646 ⚠) ; partenaires
(« TODO AJM »).

À valider (classeur AJM) : date de lancement ; noms des institutions partenaires ; conventions et
objets ; actions et résultats datés ; rattachement de l’action d’octobre 2024 ; responsable.

### 6. Réhabilitation — `rehabilitation` (programme, brouillon)

Saisi : définition (29 mots : la phrase « Chaque action doit documenter… » est une consigne),
meta, corps (2 sections), projets voisins. Article rattaché : `renovation-de-la-synagogue-de-gourrama`.

Non repris : section « Comment documenter une réhabilitation ? » (consignes) ; étape Gourrama
(pas de date).

À valider (classeur AJM) : date de lancement du programme ; date et lieu exacts de l’action de
Gourrama ; rôle précis d’AJM ; source historique institutionnelle ou académique ; partenaires et
financeurs ; responsable. Définition à compléter (40 mots minimum).

### 7. Production de spectacles — `spectacles` (série d’événements, brouillon)

Saisi : définition (52 mots), meta, public, formats, corps (2 sections), projets voisins.

Non repris : section « Comment une production est-elle reliée à la mission d’AJM ? » (consigne) ;
étape « El Boustane Sepharadi » (pas de date ni de lieu).

À valider (classeur AJM) : date de lancement ; chronologie des productions ; artistes et
intervenants ; partenaires et lieux ; photos et crédits ; responsable.

### 8. Célébration des fêtes juives — `fetes-juives` (série d’événements, brouillon)

Saisi : définition (56 mots), meta, public, fêtes (« Au programme »), corps (2 sections), étape
« Noche de Mimona » (avril 2023, article `noche-de-mimona`), projets voisins.

Non repris : section « Quelle édition est déjà signalée ? » (recommandation éditoriale et TODO) ;
lieu « Rabat — à confirmer » ; résumé de l’étape (« signalée dans les contenus AJM »).

À valider (classeur AJM) : date de lancement ; titre, date et ville exacts de l’édition 2023 ;
chronologie des autres fêtes ; partenaires ; responsable.

### 9. Cours d’hébreu — `cours-hebreu` (cours, brouillon)

Saisi : définition (32 mots : la phrase « La page doit préciser… » est une consigne), meta (sans
la mention finale « Modalités à confirmer. »), modalité « en ligne », corps (1 section),
partenaire École de Tourisme de l’Université de Haïfa, projets voisins.

Non repris : sections « À qui s’adresse le cours ? », « Où et quand… », « Comment s’inscrire ? »
(TODO et consignes). Requête SEO : ne pas cibler « Rabat » tant qu’une offre locale n’est pas
confirmée (note du classeur).

À valider (classeur AJM) : date de lancement ; public et niveaux ; horaires et fuseau ;
enseignants ; modalités et coût d’inscription ; prochaine session ; responsable. Aucun article
rattaché : au moins un article publié est nécessaire (critère « Entité »).

### 10. Édition — `edition` (publications, brouillon)

Saisi : définition (21 mots : la phrase « La page doit inventorier… » est une consigne), meta,
formats, corps (1 section), projets voisins.

À valider (classeur AJM) : inventaire complet des titres ; dates, auteurs, éditeurs ; ISBN ;
langues ; couvertures et crédits ; modalités d’accès ; responsable. Aucun article rattaché.

### 11. Relations internationales — `relations-internationales` (programme, brouillon)

Saisi : définition (47 mots), meta, corps (1 section, 2 paragraphes), projets voisins.

À valider (classeur AJM) : date de lancement ; partenaires par pays ; actions datées et
résultats ; conventions ; articles et photos ; requête SEO principale ; responsable. Aucun article
rattaché.

### Points communs aux 10 projets

- [ ] Plusieurs paragraphes publiés citent « le guide interne » ou « le descriptif
      institutionnel » (texte AJM repris tel quel) : à reformuler pour les lecteurs si AJM le
      souhaite.
- [ ] Appel à l’action propre à chaque projet (fourni dans le classeur) : le site affiche pour
      l’instant le bloc commun « Suivre ou soutenir ce projet » ; un champ dédié est à prévoir si
      AJM veut ces textes.
- [ ] Partenaires créés inactifs, sans logo ni site : à compléter pour la section « Partenaires »
      de l’accueil.
