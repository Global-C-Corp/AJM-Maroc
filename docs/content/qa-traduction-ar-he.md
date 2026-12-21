# QA — traduction intégrale du site en arabe et en hébreu

Rapport de contrôle de la mission « traduction intégrale AR / HE » (décembre 2026). Le français est
la source officielle. L’anglais n’a servi que de référence secondaire. **Aucune anomalie française
n’a été corrigée en silence** : elles sont listées ci-dessous pour arbitrage par AJM.

## 1. Périmètre traduit

| Contenu                                                                                                       | AR  | HE  | Source                                            |
| ------------------------------------------------------------------------------------------------------------- | --- | --- | ------------------------------------------------- |
| Dictionnaires d’interface (parité des clés avec `fr.ts`)                                                      | ✅  | ✅  | `src/lib/i18n/dictionaries/`                      |
| Textes institutionnels (hero, association, cinq axes, pied de page)                                           | ✅  | ✅  | `src/content/institutional.ts`                    |
| 19 articles (titre, chapeau, corps Lexical, SEO, OG, lieu, crédits, rôles des intervenants, documents joints) | ✅  | ✅  | `content/translations/{ar,he}/posts/`             |
| 11 projets (tous les champs localisés, y compris lieux, jalons, partenaires, chiffres clés, sources)          | ✅  | ✅  | `content/translations/{ar,he}/projects/`          |
| 50 médias (texte alternatif, légende)                                                                         | ✅  | ✅  | `content/translations/{ar,he}/media.json`         |
| 47 partenaires (nom affiché)                                                                                  | ✅  | ✅  | `content/translations/{ar,he}/partners.json`      |
| Réglages du site (adresse du bureau, titres et descriptions SEO de l’accueil et des actualités)               | ✅  | ✅  | `content/translations/{ar,he}/site-settings.json` |

Le texte source figé de chaque document est dans `content/translations/source/`. La migration de
contenu compare la base à ce texte avant d’écrire ; un document dont le français a changé depuis
est ignoré (rien n’est écrit) et signalé dans les journaux de migration.

## 2. Règles appliquées

- Nom officiel « Association Les Amis du Judaïsme Marocain (AJM) » conservé tel quel en AR / HE ;
  aucun nom officiel arabe ou hébreu n’a été inventé.
- Noms de personnes en alphabet latin (sauf personnalités israéliennes connues dans le corps du
  texte hébreu). Dates et nombres inchangés. Titres d’œuvres : original conservé, avec glose.
- Noms d’événements officiels (« Jewish Days of Tangier », « Jewish Days », « MADEM ») conservés.
- Titres d’articles de presse cités : laissés dans leur langue d’origine, balisés `lang` et
  `hreflang` (ce sont des citations, pas du contenu AJM).
- Arabe : impératif au pluriel de politesse, noms de mois marocains (ex. « غشت »), « الطائفة اليهودية ».
- Hébreu : maqaf (־) devant un mot latin ou une variable, « עמוד » pour « page », « מחזור » pour un
  cycle MADEM, « מהדורה » pour une édition de festival.
- Coordonnées (e-mail, URL, téléphone) isolées en LTR dans les pages RTL (`src/lib/i18n/bidi.ts`).

## 3. Anomalies du texte français (à arbitrer par AJM)

Les traductions suivent le texte FR ; quand une coquille évidente aurait été propagée, la
traduction donne la forme correcte et l’écart est signalé ici.

- posts/2 [0] : « L'Association AJM appuyé » (auxiliaire « a » manquant) ; « parmi elle » (accord : « parmi elles »).
- posts/3 [2] : paragraphe « qwert » (texte de test resté dans le corps de l'article). Recopié tel quel en AR/HE pour garder la structure ; à supprimer en FR, puis dans AR/HE.
- posts/4 [4] : « AMAE - Asociación Medio Ambiente y Educación en Almería AMAE » (sigle répété en fin de ligne).
- posts/9 [1] : « Tanger, 10, 11 et 12 mars 20221 » (année « 20221 » au lieu de « 2022 »). AR/HE rendent « 2022 », conforme au reste de l'article ; à corriger en FR.
- posts/9 [5] : « repas traditonnel » (coquille : « traditionnel »).
- posts/9 [13] : « génèse » (orthographe : « genèse »).
- posts/9 [18] : « bien à l'image des usages tangéroises » (accord : « tangérois »).
- posts/9 [32] : « + 212 6 64 47 53 47 » (espace parasite après « + »).
- posts/9 [20]/[30] : David Govrin est présenté comme « ambassadeur d'Israël à Rabat » alors que [3] parle du « Bureau de Liaison d'Israël à Rabat » ; traduit fidèlement, à vérifier par AJM.
- posts/10 [0] : nom de l'association écrit « l'Association des Amis du Judaïsme Marocain (A.J.M.) » au lieu du nom officiel « Association Les Amis du Judaïsme Marocain (AJM) » ; AR/HE utilisent le nom officiel. Espace manquante dans « marocain.Cette ».
- posts/11 [0] : nom écrit « L'Association des Amis du Judaïsme Marocain (AJM) » au lieu du nom officiel ; AR/HE utilisent le nom officiel.
- posts/12 titre : double espace dans « culture judéo-marocaine à travers » ; sigle écrit « L'A.J.M. ».
- posts/12 [0] : nom écrit « l'Association des Amis du Judaïsme Marocain (A.J.M.) » ; année de l'événement absente (« les 28, 29 et 30 avril »), non ajoutée en AR/HE.
- posts/14 titre : « La 3é édition » (abréviation : « 3e »). [8] « le four, le hammam juifs » (accord ambigu).
- posts/15 titre : « A la découverte » (accent : « À ») ; « la Culture amazigh Judéo-Marocaine » (accord et majuscules). Corps : « amazigh » invariable par endroits, « amazighe » ailleurs.
- posts/15 : nom écrit « Simon Lévy » en [2] et « Simon Levy » en [9] ; AR/HE suivent chaque graphie, à harmoniser par AJM.
- posts/15 [7] : guillemets mixtes « "Marocains Juifs, destins contrariés'' » ; [9] espace avant le point « monuments . ».
- posts/16 [1]/[6] : nom écrit « Association des Amis du Judaïsme Marocain (AJM) » ; AR/HE utilisent le nom officiel. [8] et [9] répètent la même citation de Myriam Elmaleh Leser (doublon éditorial, traduit tel quel).
- posts/17 : « de divers universités » (accord : « diverses ») ; « ont été abondamment expliqués » (accord avec « les pages… les fêtes » : « expliquées ») ; « les membres de AJM » (élision : « d'AJM »).
- posts/18 [0] : nom écrit « l'Association des Amis du Judaïsme Marocain (AJM) ». [1] : intertitre et paragraphe collés (« objetsDans ce cadre ») ; AR/HE séparent par un point.
- posts/19 extrait : commence par une minuscule (« l'AJM a organisé »). Titre SEO/OG : « © AJM » dans un titre de page (usage inhabituel, traduit tel quel).
- media/15 : texte alternatif = nom de fichier « Coat_of_arms_of_Morocco.svg ». media/13 « copag logo », media/16 « Universite Cadi Ayyad » (accent manquant), media/18 « High-Atlas-Foundation » (tirets). AR/HE donnent un libellé propre.
- partners : 10 noms en minuscules qui ressemblent à des slugs WordPress (« copag », « ocp », « al mowafaqa », « delassus », « masen », « pacheram », « onmt », « fondation patrimoine et musee », « isr school tourism », « archives du maroc »). AR/HE : sigles en capitales, « Archives du Maroc » → أرشيف المغرب / ארכיון מרוקו, « fondation patrimoine et musee » traduit littéralement (nom officiel à confirmer), « isr school tourism » rendu « ISR School of Tourism » (identité à confirmer).

## 4. Points hors français (constatés, non modifiés)

- **Anglais en retard sur le français** : `projects.intro` et `projects.heading` du dictionnaire EN
  traduisent encore l’ancien texte FR (exception tolérée par `tests/unit/i18n-dictionaries.test.ts`).
- **EN — villes** : les champs `city` (lieux des projets) étaient partagés entre langues ; la
  migration de localisation a recopié la valeur française dans chaque langue. L’anglais affiche
  donc « Londres » (comme avant la migration) ; à traduire en EN par AJM.
- **Indexation FR / EN des projets périmée** : les statuts stockés datent d’avant les dernières
  modifications (ex. « Projets éducatifs » : FR évalué le 21/12 à 02:39 avec un critère « relecture
  humaine » qui ne concerne pas le français ; EN évalué avant sa relecture de 14:59). Laissés tels
  quels : seules les langues AR / HE ont été recalculées. Conséquence : « Projets éducatifs » est
  `index` en AR / HE (tous les critères satisfaits) mais `noindex` en FR / EN. Pour mettre FR / EN à
  jour : ouvrir le projet dans l’admin et l’enregistrer.
- **Presse** : les éléments 6 (SNRT News) et 8 (Times Of Israel) ont un titre d’article mais pas de
  langue renseignée ; le site suppose le français. À renseigner dans l’admin.
- **Pages projet** : toutes `noindex` en FR / EN (grille de complétude non satisfaite ou statut
  périmé, voir ci-dessus). En AR / HE, seule « Projets éducatifs » est indexable.
- **Médias ajoutés pendant la mission** : 17 logos (ids 57 à 73) ont été téléversés le 21/12 entre
  17:43 et 18:20, après l’export. Ils ne sont pas dans la migration ; leurs textes alternatifs
  restent en français (statut `error` : aucun fournisseur de traduction configuré). Sans effet
  visible : un logo de partenaire prend comme texte alternatif le nom du partenaire, traduit.
  Les médias 57 (Nordic Center) et 58 (UM6P) n’ont de texte alternatif qu’en anglais (téléversés
  avec l’admin en anglais) : à compléter en français.
- **Hash source** : 17 articles sur 19 avaient un hash source périmé et les projets n’en avaient
  pas (situation antérieure). La migration de contenu les recalcule ; une réouverture FR sans
  modification ne relance donc aucune traduction (testé).

## 5. Choix de publication

- Statuts AR / HE : `up-to-date`, `error` vide, `translatedAt` et `reviewedAt` = date de la
  migration. `reviewedBy` reste vide : aucune relecture humaine nominative n’a eu lieu.
- `manual` reste `false` : les articles AR / HE affichent la mention « traduit automatiquement
  depuis le français » avec un lien vers l’original. C’est exact (traduction produite par un
  assistant IA, sans relecture native). À retirer par AJM après relecture humaine (cocher la
  traduction comme manuelle ou relue dans l’admin).
- Noms des partenaires : désormais localisés (champ `Partners.name`), mais hors du flux de
  traduction automatique ; une modification FR d’un nom doit être reportée à la main dans EN / AR / HE.
- Aucune indexation forcée : `noindex` et grille de complétude inchangés.
- Ouverture publique : AR / HE ajoutés aux langues de production (`productionDefault`,
  `src/lib/i18n/public.ts`). Pour refermer une langue sans redéployer : `PUBLIC_LOCALES` sur Vercel.

## 6. Contrôles effectués

| Contrôle                                                                                                                                                                                                                                                                       | Résultat                                                                                                                                     |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------- |
| Parité des clés `fr` = `en` = `ar` = `he`, variables identiques, aucun libellé vide ou en français                                                                                                                                                                             | ✅ `tests/unit/i18n-dictionaries.test.ts`                                                                                                    |
| Contenus éditoriaux AR / HE complets, même structure Lexical que le FR, aucun mot français hors noms propres                                                                                                                                                                   | ✅ `tests/unit/editorial-translations.test.ts` (62 tests)                                                                                    |
| Migration sur copie de la production : 256 écritures, 0 document ignoré, FR / EN identiques avant / après                                                                                                                                                                      | ✅                                                                                                                                           |
| Migration sur base vide : aucune écriture, aucun échec                                                                                                                                                                                                                         | ✅                                                                                                                                           |
| Rendu de 52 URL AR / HE : 200, `lang` / `dir` corrects, canonical, hreflang, sitemap, robots                                                                                                                                                                                   | ✅                                                                                                                                           |
| Aucun repli français visible (accueil, actualités, projets, MADEM, 3 articles, desktop + mobile)                                                                                                                                                                               | ✅ `tests/e2e/i18n-ar-he.spec.ts` (20 tests)                                                                                                 |
| Captures RTL desktop / mobile (accueil, MADEM, article, listes) sans débordement horizontal                                                                                                                                                                                    | ✅                                                                                                                                           |
| `pnpm lint`, `pnpm typecheck`, `pnpm test` (393), `pnpm test:int` (41), `pnpm build`                                                                                                                                                                                           | ✅                                                                                                                                           |
| Production (Neon) avant écriture : snapshot `before-ar-he-full-translation` (21/12, 18:04 UTC), remplaçant l’ancien snapshot du 13/12 (quota d’un snapshot sur le plan gratuit)                                                                                                | ✅                                                                                                                                           |
| Production après migrations : empreintes des lignes FR et EN identiques avant / après (9 tables localisées, statuts EN des articles et projets, anciennes valeurs partagées) ; 19 articles, 11 projets et 50 médias `up-to-date` en AR et HE, aucune erreur, `reviewedBy` vide | ✅                                                                                                                                           |
| `pnpm test:e2e` sur la copie de production                                                                                                                                                                                                                                     | 79 ✅, 4 ❌ dans `projects.spec.ts` : ce fichier suppose le seed de démonstration (bloc `#definition`, EN non relu) ; sans lien avec AR / HE |
