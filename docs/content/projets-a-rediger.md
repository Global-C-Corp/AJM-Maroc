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
d’AJM : tous les champs ci-dessous restent vides jusqu’à réception d’informations vérifiées.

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

### 2. Le Maroc aujourd’hui et demain (MADEM) — `madem` (programme)

Questions communes, plus : nombre de voyages d’étude et de participants par édition (avec source),
pays de résidence des participants, institutions visitées.

Articles rattachés : `juin-2016-le-maroc-aujourdhui-et-demain`,
`juin-2018-le-maroc-aujourdhui-et-demain`.

### 3. Le Maroc en Mouvement — `maroc-en-mouvement` (programme)

Questions communes, plus : liste des réunions (ville, date, partenaire local), intervenants.

Articles rattachés : `2017-le-maroc-en-mouvement-montreal`, `2018-le-maroc-en-mouvement-seville`,
`2019-le-maroc-en-mouvement-londres`, `2019-le-maroc-en-mouvement-almeria`.

### 4. Coopération pour projets éducatifs — `projets-educatifs` (programme)

Questions communes, plus : référence de la convention avec le ministère de l’Éducation nationale
(date, objet), établissements concernés, séminaires de formation (dates, lieux, nombre de
participants, attestation).

Articles rattachés : `2021-partenariat-avec-le-ministere-de-leducation-nationale-au-maroc`,
`lycee-andre-malraux-visite-le-patrimoine-judeomarocain`,
`un-seminaire-diplomant-de-formation-le-judaisme-marocain-histoire-et-culture-au-profit-des-guides-touristiques-de-marrakech`
⚠ (article 2901), `seminaire-de-formation` ⚠ (article 2737).

Presse liée : Le360, TelQuel (séminaire des guides de Marrakech, août 2023).

### 5. Coopération académique internationale — `cooperation-academique` (programme)

Questions communes, plus : universités et instituts partenaires, conventions (dates, objet),
programmes d’accueil d’étudiants.

Articles rattachés : `2021-2022-cooperation-universitaire-internationale`,
`des-etudiants-americains-simmergent-dans-la-culture-juive-marocaine` ⚠ (article 4646).

### 6. Réhabilitation — `rehabilitation` (programme)

Questions communes, plus : lieux réhabilités (nom, ville, dates des travaux), maîtres d’ouvrage et
financeurs.

Article rattaché : `renovation-de-la-synagogue-de-gourrama`.

### 7. Production de spectacles — `spectacles` (série d’événements)

Questions communes, plus : spectacles produits (titre, date, lieu, artistes), prochaines dates.

Article rattaché : `el-boustane-sepharadi`.

### 8. Célébration des fêtes juives — `fetes-juives` (série d’événements)

Questions communes, plus : fêtes célébrées par année (date, lieu), public accueilli.

Article rattaché : `noche-de-mimona`.

### 9. Cours d’hébreu — `cours-hebreu` (cours)

Questions communes, plus : niveau, horaires, lieu ou plateforme, modalité (présentiel, en ligne,
mixte), lien d’inscription, rôle de l’École de Tourisme de l’Université de Haïfa.

Aucun article rattaché : au moins un article publié est nécessaire (critère « Entité »).

### 10. Édition — `edition` (publications)

Questions communes, plus : ouvrages et médias publiés (titre, ISBN, date de parution, lien).

Aucun article rattaché.

### 11. Relations internationales — `relations-internationales` (programme)

Questions communes, plus : associations, bibliothèques, musées et organisations partenaires
(nom, pays, nature de la relation).

Aucun article rattaché.
