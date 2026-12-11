/**
 * Contenu éditorial validé pour le seed des pages projet (mission D-06 §8 — seed uniquement,
 * jamais lu par le site). Textes saisis mot pour mot ; seule l’apostrophe typographique (’)
 * remplace l’apostrophe droite, comme dans le reste du contenu institutionnel.
 *
 * ⚠ Aucun ajout : tout champ absent de §8 reste vide (→ `noindex` automatique).
 */

// --- Lexical (corps riche) ----------------------------------------------------

const text = (value: string) => ({
  type: 'text',
  text: value,
  format: 0,
  style: '',
  mode: 'normal',
  detail: 0,
  version: 1,
})
const base = { format: '', indent: 0, version: 1, direction: 'ltr' as const }
const h2 = (value: string) => ({ ...base, type: 'heading', tag: 'h2', children: [text(value)] })
const p = (value: string) => ({
  ...base,
  type: 'paragraph',
  textFormat: 0,
  textStyle: '',
  children: [text(value)],
})
const ul = (items: string[]) => ({
  ...base,
  type: 'list',
  listType: 'bullet',
  start: 1,
  tag: 'ul',
  children: items.map((item, i) => ({
    ...base,
    type: 'listitem',
    value: i + 1,
    children: [text(item)],
  })),
})
const root = (children: unknown[]) => ({ root: { ...base, type: 'root', children } })

// --- Rattachements d’articles (§8.1) -----------------------------------------

/**
 * Articles FR rattachés à chaque projet (slugs WordPress conservés). `toConfirm` : rattachement à
 * confirmer par AJM (articles WordPress 2901, 2737, 2858, 4646) — rattaché quand même.
 */
export const projectPostLinks: Record<string, Array<{ slug: string; toConfirm?: true }>> = {
  'jewish-days': [
    { slug: 'jewish-days-of-tangier' },
    { slug: 'la-3e-edition-des-jewish-days-of-tangier-2023' },
    { slug: 'journees-juives-dagadir', toConfirm: true },
  ],
  madem: [
    { slug: 'juin-2016-le-maroc-aujourdhui-et-demain' },
    { slug: 'juin-2018-le-maroc-aujourdhui-et-demain' },
  ],
  'maroc-en-mouvement': [
    { slug: '2017-le-maroc-en-mouvement-montreal' },
    { slug: '2018-le-maroc-en-mouvement-seville' },
    { slug: '2019-le-maroc-en-mouvement-londres' },
    { slug: '2019-le-maroc-en-mouvement-almeria' },
  ],
  'projets-educatifs': [
    { slug: '2021-partenariat-avec-le-ministere-de-leducation-nationale-au-maroc' },
    { slug: 'lycee-andre-malraux-visite-le-patrimoine-judeomarocain' },
    {
      slug: 'un-seminaire-diplomant-de-formation-le-judaisme-marocain-histoire-et-culture-au-profit-des-guides-touristiques-de-marrakech',
      toConfirm: true,
    },
    { slug: 'seminaire-de-formation', toConfirm: true },
  ],
  'cooperation-academique': [
    { slug: '2021-2022-cooperation-universitaire-internationale' },
    {
      slug: 'des-etudiants-americains-simmergent-dans-la-culture-juive-marocaine',
      toConfirm: true,
    },
  ],
  rehabilitation: [{ slug: 'renovation-de-la-synagogue-de-gourrama' }],
  spectacles: [{ slug: 'el-boustane-sepharadi' }],
  'fetes-juives': [{ slug: 'noche-de-mimona' }],
  'cours-hebreu': [],
  edition: [],
  'relations-internationales': [],
}

/** Ordre de publication souhaité par AJM (§8.1) ; les 6 autres restent `noindex`. */
export const publicationOrder = [
  'jewish-days',
  'madem',
  'maroc-en-mouvement',
  'projets-educatifs',
  'cooperation-academique',
] as const

// --- Jewish Days (§8.2) -------------------------------------------------------

/** Dates à midi UTC : le jour reste le même quel que soit le fuseau d’affichage. */
const day = (iso: string) => `${iso}T12:00:00.000Z`

export const jewishDaysPartners = [
  { name: 'Fondation Lorin', role: 'Co-organisatrice à Tanger', period: '2022, 2023' },
  {
    name: 'Ministère de la Jeunesse, de la Culture et de la Communication',
    role: 'Égide',
    period: '2022, 2023',
  },
  { name: 'Mairie de Tanger', role: 'Participation', period: '2022' },
  { name: 'Communauté israélite de Tanger', role: 'Participation', period: '2022' },
  { name: 'Conseil régional', role: 'Réception de clôture', period: '2023' },
] as const

export const jewishDaysContent = {
  definition:
    'Les Jewish Days sont une série de rencontres culturelles organisées depuis mars 2022 par l’Association Les Amis du Judaïsme Marocain (AJM) pour faire connaître le patrimoine judéo-marocain : conférences, visites guidées des lieux juifs, projections, expositions de photos, repas du Chabbat et concerts, à Tanger, Asilah et Agadir.',
  facts: {
    since: day('2022-03-01'),
    places: [
      { name: 'Tanger', city: 'Tanger', country: 'MA' },
      { name: 'Asilah', city: 'Asilah', country: 'MA' },
      { name: 'Agadir', city: 'Agadir', country: 'MA' },
    ],
    frequency: '3 jours, ouverts au public',
    programme: 'Conférences, visites guidées, projections, repas du Chabbat, concert',
  },
  body: root([
    h2('Que sont les Jewish Days d’AJM ?'),
    p(
      'Les Jewish Days sont trois jours de rencontres consacrés au patrimoine juif d’une ville marocaine. Chaque édition associe une conférence-débat, une visite guidée des lieux de présence juive, une projection, un repas traditionnel du Chabbat et un concert.',
    ),
    p(
      'AJM a lancé le format à Tanger en mars 2022 avec la Fondation Lorin, sous l’égide du ministère de la Jeunesse, de la Culture et de la Communication. Le projet a été initié et dirigé par Myriam Mesmoudi et Nacima Kerouad, pour encourager le dialogue interreligieux et interculturel dans une ville carrefour.',
    ),
    h2('Où et quand ont eu lieu les éditions ?'),
    p('Trois éditions ont eu lieu entre mars 2022 et juin 2023, à Tanger, Agadir et Asilah.'),
    p(
      'La première s’est tenue à Tanger du 10 au 12 mars 2022, placée sous le signe de la Journée internationale de la femme. Les Journées juives d’Agadir ont suivi du 16 au 18 mars 2023, consacrées à la culture judéo-amazighe. La 3e édition des Jewish Days Of Tangier a eu lieu du 8 au 10 juin 2023, avec une journée à Asilah.',
    ),
    h2('Que découvre-t-on pendant les Jewish Days ?'),
    p(
      'Les visites suivent les lieux de la présence juive dans chaque ville, et les conférences replacent ces lieux dans l’histoire.',
    ),
    ul([
      'Tanger : Grand Socco, rue Siaghine, Petit Socco, Bab Marsa, cimetière israélite, rue du Portugal.',
      'Asilah : synagogue du Kahal, mikvé, four et hammam juifs, cimetière.',
      'Agadir : synagogue d’Agadir et Kasbah Oufella.',
    ]),
    p(
      'Les conférences ont porté sur le statut de la femme dans les traditions juive et musulmane (2022), le judaïsme du Sud et l’habitat juif amazigh et saharien (Agadir, 2023), et la saga des Marocains juifs en Amazonie (Tanger, 2023).',
    ),
    h2('Qui organise les Jewish Days ?'),
    p('AJM organise les Jewish Days depuis Rabat ; à Tanger, elle s’associe à la Fondation Lorin.'),
    p(
      'L’édition 2022 a aussi réuni la mairie de Tanger et la Communauté israélite de Tanger. En 2023, le Conseil régional a offert la réception de clôture au Ryad Salam.',
    ),
    h2('Comment participer ?'),
    p(
      'Le programme est ouvert au public. Les dates, le programme et les modalités d’inscription de la prochaine édition sont publiés sur cette page dès qu’AJM les annonce.',
    ),
  ]),
  milestones: [
    {
      date: day('2022-03-10'),
      endDate: day('2022-03-12'),
      title: '1re édition',
      summary:
        'Le statut de la femme dans les traditions juive et musulmane, pour la Journée internationale de la femme.',
      place: 'Tanger',
      postSlug: 'jewish-days-of-tangier',
    },
    {
      date: day('2023-03-16'),
      endDate: day('2023-03-18'),
      title: 'Journées juives d’Agadir',
      summary:
        'La culture judéo-amazighe, avec un hommage à Simon Lévy et un concert de musique amazighe.',
      place: 'Agadir',
      postSlug: 'journees-juives-dagadir',
    },
    {
      date: day('2023-06-08'),
      endDate: day('2023-06-10'),
      title: '3e édition',
      summary: 'Une journée à Asilah : synagogue du Kahal, mikvé, four et hammam juifs.',
      place: 'Tanger et Asilah',
      postSlug: 'la-3e-edition-des-jewish-days-of-tangier-2023',
    },
  ],
  keyFigures: [
    {
      value: '3',
      label: 'éditions publiées (2022–2023)',
      sourceName: 'Comptes rendus AJM',
      sourceUrl: '#editions',
      sourceDate: day('2024-03-09'),
    },
    {
      value: '3',
      label: 'villes : Tanger, Asilah, Agadir',
      sourceName: 'Comptes rendus AJM',
      sourceUrl: '#editions',
      sourceDate: day('2024-03-09'),
    },
    {
      value: '50',
      label: 'personnes, salle comble, à la conférence d’ouverture de mars 2022',
      sourceName: 'Compte rendu AJM 2022',
      sourceUrl: '/actualites/jewish-days-of-tangier/',
      sourceDate: day('2022-03-15'),
    },
    {
      value: '4',
      label: 'reportages de presse',
      sourceName: 'SNRT News, AA Peace Institute, High Atlas Foundation, Brut',
      sourceUrl: '#presse',
      sourceDate: day('2023-06-29'),
    },
  ],
  sources: [
    {
      sourceType: 'ajm',
      title: 'Compte rendu des Jewish Days Of Tangier',
      publisher: 'AJM',
      url: '/actualites/jewish-days-of-tangier/',
      publishedAt: day('2022-03-15'),
    },
    {
      sourceType: 'ajm',
      title: 'À la découverte des Journées juives d’Agadir',
      publisher: 'AJM',
      url: '/actualites/journees-juives-dagadir/',
      publishedAt: day('2024-03-09'),
    },
    {
      sourceType: 'ajm',
      title: 'La 3e édition des Jewish Days Of Tangier 2023',
      publisher: 'AJM',
      url: '/actualites/la-3e-edition-des-jewish-days-of-tangier-2023/',
      publishedAt: day('2024-03-09'),
    },
    {
      sourceType: 'press',
      title: 'Le programme « Jewish Days of Tangier » tient sa première édition',
      publisher: 'SNRT News',
      url: 'https://snrtnews.com/fr/article/le-programme-jewish-days-of-tangier-tient-sa-premiere-edition-35701',
      publishedAt: day('2022-03-11'),
    },
    {
      sourceType: 'press',
      title: 'Le patrimoine judéo-marocain de Tanger à l’honneur (vidéo)',
      publisher: 'Brut Afrique',
      url: 'https://www.brut.media/afrique/videos/le-patrimoine-judeo-marocain-de-tanger-a-l-honneur',
      publishedAt: day('2023-06-29'),
    },
  ],
} as const

// --- PressMedia (§8.3) --------------------------------------------------------

/** `publicationDate` vide quand §8.3 ne donne pas le jour (jamais deviné). */
export const pressMediaSeeds = [
  {
    name: 'Le360',
    articleTitle:
      'Marrakech : quinze guides de tourisme formés sur l’histoire du judaïsme marocain',
    url: 'https://fr.le360.ma/societe/marrakech-quinze-guides-de-tourisme-formes-sur-lhistoire-du-judaisme-marocain_AQV6TRHVWNFTHDDHGINEC3T7GU/',
    publicationDate: null,
    language: 'fr',
    projects: ['projets-educatifs'],
  },
  {
    name: 'TelQuel',
    articleTitle:
      'Marrakech : séminaire de formation au profit des guides touristiques sur le judaïsme marocain',
    url: 'https://telquel.ma/instant-t/2023/08/24/marrakech-seminaire-de-formation-au-profit-des-guides-touristiques-sur-le-judaisme-marocain_1827374/',
    publicationDate: day('2023-08-24'),
    language: 'fr',
    projects: ['projets-educatifs'],
  },
  {
    name: 'Brut Afrique',
    articleTitle: 'Le patrimoine judéo-marocain de Tanger à l’honneur',
    url: 'https://www.brut.media/afrique/videos/le-patrimoine-judeo-marocain-de-tanger-a-l-honneur',
    publicationDate: day('2023-06-29'),
    language: 'fr',
    projects: ['jewish-days'],
  },
  {
    name: 'AA Peace Institute',
    articleTitle: 'Morocco: "Jewish Days of Tangiers" holds intercultural dialogue',
    url: 'https://www.aapeaceinstitute.org/latest/morocco-jewish-days-of-tangiers-holds-intercultural-dialogue',
    publicationDate: day('2022-03-24'),
    language: 'en',
    projects: ['jewish-days'],
  },
  {
    name: 'SNRT News',
    articleTitle: 'Le programme « Jewish Days of Tangier » tient sa première édition',
    url: 'https://snrtnews.com/fr/article/le-programme-jewish-days-of-tangier-tient-sa-premiere-edition-35701',
    publicationDate: day('2022-03-11'),
    language: 'fr',
    projects: ['jewish-days'],
  },
  {
    name: 'High Atlas Foundation',
    articleTitle: 'The Jewish Days of Tangier',
    url: 'https://highatlasfoundation.org/es/ideas/the-jewish-days-of-tangier',
    publicationDate: null,
    language: 'en',
    projects: ['jewish-days'],
  },
] as const
