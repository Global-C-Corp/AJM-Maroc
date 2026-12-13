/**
 * Contenu des 10 autres pages projet, fourni par AJM (`docs/content/AJM_pages_projets_par_feuille.xlsx`,
 * une feuille par projet). Seed uniquement, jamais lu par le site.
 *
 * Règles de reprise (aucun ajout, aucune reformulation) :
 * - textes repris mot pour mot ; seule la première lettre des valeurs de la fiche « En bref »
 *   passe en majuscule (affichage en tête de ligne) ;
 * - non repris, car adressés à l’équipe éditoriale et non aux lecteurs : lignes « TODO AJM »,
 *   consignes (« La page doit… », « … avant indexation », « Cette donnée doit être présentée… »),
 *   mentions « à confirmer » ; une section dont il ne reste rien n’est pas créée. Le détail est
 *   tenu dans `docs/content/projets-a-rediger.md` ;
 * - étapes : seulement celles qui ont une date (jour, mois ou année, sans jour inventé) ; lieu et
 *   résumé omis quand ils sont « à confirmer » ou ne sont qu’une consigne ;
 * - chiffres clés et sources : seulement avec un lien public (les documents internes cités —
 *   brochures, PDF, « source interne » — n’ont pas d’URL) ;
 * - partenaires : créés inactifs, sans URL ni logo (CLAUDE.md) ; période omise si « à confirmer ».
 *
 * Chaque page reste `noindex` tant qu’AJM n’a pas coché « valeur propre » et daté la relecture.
 */
import { day, h2, p, root, ul } from './lexicalSeed'
import { pressMediaSeeds } from './projectContent'

export type MilestoneSeed = {
  date: string
  datePrecision?: 'day' | 'month' | 'year'
  endDate?: string
  title: string
  summary?: string
  place?: string
  /** Article AJM rattaché (lié seulement s’il existe en base). */
  postSlug?: string
  sourceUrl?: string
}

export type PartnerSeed = { name: string; role?: string; period?: string }

export type ProjectPageSeed = {
  definition?: string
  seo?: { metaTitle?: string; metaDescription?: string }
  facts?: {
    since?: string
    places?: Array<{ name: string; city?: string; country?: string }>
    frequency?: string
    audience?: string
    programme?: string
  }
  courseDetails?: { mode?: 'onsite' | 'online' | 'mixed' }
  body?: ReturnType<typeof root>
  milestones?: MilestoneSeed[]
  keyFigures?: Array<{
    value: string
    label: string
    sourceName: string
    sourceUrl: string
    sourceDate: string
  }>
  sources?: Array<{
    sourceType: 'ajm' | 'press' | 'institutional' | 'academic'
    title: string
    publisher?: string
    url: string
    publishedAt?: string | null
  }>
  partners?: PartnerSeed[]
  /** Slugs des projets voisins (2 au plus). */
  relatedProjects?: string[]
}

const city = (name: string, country: string) => ({ name, city: name, country })

const le360 = pressMediaSeeds.find((item) => item.name === 'Le360')
const telquel = pressMediaSeeds.find((item) => item.name === 'TelQuel')
if (!le360 || !telquel) throw new Error('Presse Le360 / TelQuel absente de pressMediaSeeds.')

export const ajmProjectPages: Record<string, ProjectPageSeed> = {
  // --- 2. MADEM (brouillon avancé) ------------------------------------------------
  madem: {
    definition:
      'Le Maroc aujourd’hui et demain (MADEM) est le programme de voyages d’étude de l’Association Les Amis du Judaïsme Marocain (AJM), destiné à de jeunes Juifs d’origine marocaine vivant à l’étranger. Il leur permet de renouer avec le pays de leurs ancêtres tout en découvrant le Maroc contemporain dans ses dimensions politique, économique, sociale, culturelle, religieuse et patrimoniale.',
    seo: {
      metaTitle: 'MADEM : voyage d’étude et de découverte au Maroc | AJM',
      metaDescription:
        'MADEM est le voyage d’étude d’AJM destiné aux jeunes Juifs d’origine marocaine vivant à l’étranger pour découvrir le Maroc contemporain et leurs racines.',
    },
    facts: {
      places: [
        'Rabat',
        'Casablanca',
        'Ouarzazate',
        'Marrakech',
        'Ben Guérir',
        'Essaouira',
        'Dakhla',
        'Agadir',
        'Taroudant',
        'Illigh',
        'Tiznit',
      ].map((name) => city(name, 'MA')),
      audience: 'Jeunes Juifs d’origine marocaine résidant à l’étranger',
      frequency:
        'Rencontres institutionnelles, économie et innovation, patrimoine juif, culture, échanges universitaires et vie communautaire',
    },
    body: root([
      h2('Qu’est-ce que MADEM ?'),
      p(
        'MADEM — Le Maroc aujourd’hui et demain — est un voyage d’étude et de découverte organisé par l’Association Les Amis du Judaïsme Marocain (AJM) pour de jeunes Juifs d’origine marocaine résidant à l’étranger. Le programme crée un lien direct entre leurs racines familiales et le Maroc d’aujourd’hui, à travers une immersion dans la vie politique, économique, sociale, culturelle, religieuse et patrimoniale du Royaume.',
      ),
      p(
        'Chaque édition réunit environ vingt participants pendant une semaine. AJM conçoit le programme, sélectionne et accompagne le groupe, coordonne les rencontres et organise le séjour en partenariat avec les institutions et acteurs marocains mobilisés.',
      ),
      h2('À qui s’adresse MADEM ?'),
      p(
        'MADEM s’adresse à de jeunes Juifs d’origine marocaine vivant à l’étranger qui souhaitent approfondir leur lien avec le Maroc, mieux connaître le pays de leurs ancêtres et comprendre ses réalités contemporaines. Les éditions ont réuni des participants venus notamment du Canada, du Chili, des États-Unis, de France et d’Israël.',
      ),
      p(
        'Pour l’édition préparée en 2022, les candidatures visaient des participants francophones de 25 à 40 ans, sélectionnés sur leur intérêt et leur motivation à vivre cette expérience.',
      ),
      h2('Que propose le programme ?'),
      p(
        'Le voyage combine rencontres institutionnelles, visites d’entreprises et de sites économiques, échanges universitaires, découverte des territoires, visites de lieux de mémoire juifs, patrimoine, culture et vie communautaire.',
      ),
      p(
        'Le programme a notamment conduit les participants à Rabat, Casablanca, Ouarzazate, Marrakech, Ben Guérir, Essaouira, Dakhla, Agadir, Taroudant, Illigh et Tiznit. Les activités ont porté sur des secteurs comme l’agriculture, la pêche, l’énergie, l’innovation, l’enseignement supérieur et le développement territorial, parallèlement à la découverte du patrimoine judéo-marocain.',
      ),
      h2('Quelle place occupe le patrimoine judéo-marocain ?'),
      p(
        'Le patrimoine est au cœur de MADEM. Les participants visitent des mellahs, synagogues, cimetières, musées et lieux de mémoire, rencontrent des acteurs de la vie juive marocaine et prennent part à des temps communautaires, notamment autour du Chabbat.',
      ),
      p(
        'Ces séquences inscrivent la mémoire familiale dans les lieux, les pratiques et l’histoire du judaïsme marocain, tout en la reliant au Maroc contemporain.',
      ),
      h2('Comment AJM organise-t-elle le voyage ?'),
      p(
        'AJM assure la conception et la coordination du programme, la liaison avec les participants et les partenaires, l’encadrement de la délégation et le bon déroulement du séjour.',
      ),
      p(
        'Le ministère chargé des Marocains résidant à l’étranger a accompagné et financé plusieurs éditions du programme, notamment le transport, l’hébergement et la restauration. Des repas casher sont prévus dans le cadre du séjour, notamment pour le Chabbat.',
      ),
      h2('L’esprit de MADEM'),
      p(
        'MADEM est une expérience de transmission, de découverte et de rencontre. Le programme permet à de jeunes Juifs d’origine marocaine de retrouver une relation concrète avec le Maroc, de mieux connaître son histoire et son patrimoine juif, et de découvrir directement ses institutions, ses territoires, ses acteurs et ses transformations.',
      ),
    ]),
    milestones: [
      {
        date: day('2018-06-22'),
        endDate: day('2018-07-01'),
        place: 'Rabat, Casablanca, Ouarzazate, Marrakech, Ben Guérir, Essaouira',
        title: 'Voyage d’étude 2018',
        summary:
          'Voyage d’étude sur le Maroc contemporain combinant patrimoine juif, institutions, innovation, universités et économie.',
        postSlug: 'juin-2018-le-maroc-aujourdhui-et-demain',
      },
      {
        date: day('2019-06-16'),
        endDate: day('2019-06-23'),
        place: 'Casablanca, Dakhla, Agadir, Taroudant, Illigh, Tiznit, Marrakech',
        title: 'Voyage d’étude 2019',
        summary:
          'Une vingtaine de jeunes Juifs d’origine marocaine découvrent le Maroc contemporain et son patrimoine.',
      },
    ],
    partners: [
      {
        name: 'Ministère marocain chargé des Marocains résidant à l’étranger',
        role: 'Partenaire institutionnel ; organisation/soutien selon les éditions, financement annoncé du voyage 2022',
        period: '2018, 2019, 2022 (annoncé)',
      },
    ],
    relatedProjects: ['maroc-en-mouvement', 'jewish-days'],
  },

  // --- 3. Le Maroc en Mouvement (brouillon avancé) ------------------------------
  'maroc-en-mouvement': {
    definition:
      'Le Maroc en Mouvement est un programme de conférences internationales porté depuis octobre 2012 par l’Association Les Amis du Judaïsme Marocain (AJM) pour présenter le Maroc contemporain, ses réalités et ses défis politiques, économiques, sociaux et culturels, à des Marocains vivant à l’étranger et aux citoyens des pays d’accueil.',
    seo: {
      metaTitle: 'Le Maroc en Mouvement : dialogues internationaux | AJM',
      metaDescription:
        'Depuis 2012, Le Maroc en Mouvement organise des conférences internationales sur le Maroc contemporain avec des experts marocains et locaux.',
    },
    facts: {
      since: day('2012-10-01'),
      places: [
        city('Lyon', 'FR'),
        city('Londres', 'GB'),
        city('Lisbonne', 'PT'),
        city('Montréal', 'CA'),
        city('Séville', 'ES'),
        city('Almería', 'ES'),
        city('Copenhague', 'DK'),
        city('Stockholm', 'SE'),
        city('Oslo', 'NO'),
      ],
      audience: 'Marocains du monde et citoyens des pays d’accueil',
      frequency:
        'Experts marocains + spécialistes locaux, présentations, débats, synthèse et réception',
      programme:
        'Développement, climat, démocratie, droits humains, sécurité régionale, coexistence, culture et société',
    },
    body: root([
      h2('Qu’est-ce que Le Maroc en Mouvement ?'),
      p(
        'Le Maroc en Mouvement est une série de rencontres internationales consacrées au Maroc contemporain. AJM y réunit des experts marocains et des spécialistes du pays d’accueil pour présenter et discuter des réalités politiques, économiques, sociales et culturelles du Maroc.',
      ),
      p(
        'Les documents 2023 indiquent que ces activités existent sous le logo « Morocco on the move » depuis octobre 2012. Ils citent des rencontres antérieures à Lyon, Londres, Lisbonne, Montréal, Séville et Almería.',
      ),
      h2('À qui s’adressent ces rencontres ?'),
      p(
        'Le programme vise à la fois les Marocains vivant hors du pays et les citoyens des pays d’accueil qui souhaitent mieux connaître le Maroc.',
      ),
      p(
        'Le format décrit dans les brochures associe généralement deux ou trois experts du Maroc à un nombre comparable de spécialistes locaux. Les thèmes sont choisis avec les organisations partenaires, puis présentés devant le public avant un temps de discussion.',
      ),
      h2('Quels sujets sont abordés ?'),
      p(
        'Les archives mentionnent notamment la Constitution marocaine de 2011, la place des femmes, les médias, l’économie, les plans sectoriels de développement, la vie culturelle, les politiques migratoires et la coexistence.',
      ),
      p(
        'Pour la série Scandinavie 2023, les thèmes centraux étaient le nouveau modèle de développement du Maroc et l’adaptation au changement climatique, les progrès en matière de démocratie et de droits humains, ainsi que les défis de sécurité régionale et la lutte contre l’extrémisme et le terrorisme.',
      ),
      h2('Quelles rencontres ont eu lieu en Scandinavie en 2023 ?'),
      p(
        'Trois rencontres sont documentées en mai 2023 : Copenhague le 8 mai, Stockholm le 10 mai et Oslo le 12 mai.',
      ),
      p(
        'À Copenhague, la rencontre s’est tenue au Bio ASTA Cinemateket avec le Danish Council for Relations. À Stockholm, elle a eu lieu à l’Aula Magna de Stockholm University. À Oslo, AJM a collaboré avec le Norwegian Institute of International Affairs (NUPI).',
      ),
      // « Intervenants documentés — Scandinavie 2023 » (feuille AJM).
      ul([
        'Albert Sasson — modération',
        'Badr Ikken — développement, énergie et climat',
        'Laila Fathi — sécurité régionale et lutte contre l’extrémisme',
        'Lotte Lund — démocratie et droits humains à Copenhague',
        'Marianne Aringberg Laanatza — multiculturalisme et coexistence à Stockholm',
        'Salim Belyazid — comparaison Maroc–Suède à Stockholm',
        'Ahmed Abbadi — sécurité régionale à Oslo',
        'Omniya Achour — démocratie et droits humains à Oslo',
      ]),
      h2('Avec quels partenaires Le Maroc en Mouvement travaille-t-il ?'),
      p(
        'La série Scandinavie 2023 a été organisée avec le soutien du Ministère des Affaires étrangères, de la Coopération africaine et des Marocains résidant à l’étranger, ainsi que de la Fondation Hassan II pour les Marocains résidant à l’étranger.',
      ),
      p(
        'Les brochures citent également, selon les villes, le Danish Council for Relations, le Norwegian Institute of International Affairs et d’autres organisations nordiques associées au dialogue.',
      ),
    ]),
    milestones: [
      {
        date: day('2023-05-08'),
        place: 'Copenhague, Danemark',
        title: 'Scandinavia–Morocco Dialogue',
        summary:
          'Développement et climat, démocratie et droits humains, sécurité régionale et lutte contre l’extrémisme.',
      },
      {
        date: day('2023-05-10'),
        place: 'Stockholm, Suède',
        title: 'Scandinavia–Morocco Dialogue',
        summary: 'Rencontre à Stockholm University avec experts marocains et suédois.',
      },
      {
        date: day('2023-05-12'),
        place: 'Oslo, Norvège',
        title: 'Scandinavia–Morocco Dialogue',
        summary: 'Rencontre organisée avec le Norwegian Institute of International Affairs.',
      },
    ],
    partners: [
      {
        name: 'Ministère des Affaires étrangères, de la Coopération africaine et des Marocains résidant à l’étranger',
        role: 'Soutien',
        period: '2023',
      },
      {
        name: 'Fondation Hassan II pour les Marocains résidant à l’étranger',
        role: 'Soutien',
        period: '2023',
      },
      {
        name: 'Danish Council for Relations',
        role: 'Collaboration locale à Copenhague',
        period: '2023',
      },
      {
        name: 'Norwegian Institute of International Affairs (NUPI)',
        role: 'Collaboration locale à Oslo',
        period: '2023',
      },
      { name: 'Stockholm University', role: 'Lieu de la rencontre de Stockholm', period: '2023' },
    ],
    relatedProjects: ['madem', 'relations-internationales'],
  },

  // --- 4. Coopération pour projets éducatifs (brouillon) -------------------------
  'projets-educatifs': {
    definition:
      'La Coopération pour projets éducatifs est un programme de l’Association Les Amis du Judaïsme Marocain (AJM) qui développe des actions de transmission de la culture judéo-marocaine avec des acteurs éducatifs : coopération avec l’Éducation nationale, visites pédagogiques et formations destinées notamment à mieux faire connaître l’histoire du judaïsme marocain.',
    seo: {
      metaTitle: 'Projets éducatifs : transmettre le judaïsme marocain | AJM',
      metaDescription:
        'AJM collabore avec des acteurs éducatifs pour transmettre la culture judéo-marocaine par des programmes, visites et formations spécialisées.',
    },
    facts: {
      audience: 'Élèves, enseignants, professionnels de la médiation et du tourisme',
    },
    body: root([
      h2('Qu’est-ce que la coopération d’AJM pour les projets éducatifs ?'),
      p(
        'AJM développe des actions éducatives pour faire connaître la culture judéo-marocaine et son inscription dans l’histoire nationale. Le projet comprend des coopérations institutionnelles, des visites pédagogiques et des formations ciblées.',
      ),
      p(
        'Le descriptif institutionnel du projet indique qu’AJM collabore avec le Ministère de l’Éducation nationale pour l’introduction d’éléments de la culture judéo-marocaine dans les programmes officiels.',
      ),
      h2('Quelles actions éducatives sont déjà documentées ?'),
      p(
        'Le guide éditorial interne signale une coopération avec l’Éducation nationale en 2021, une visite du lycée André-Malraux en juin 2023 et des séminaires destinés aux guides touristiques en 2023.',
      ),
      h2('Quelle formation de guides a été couverte par la presse ?'),
      p(
        'En août 2023, la presse a rapporté la formation de 15 guides de Marrakech à l’histoire du judaïsme marocain.',
      ),
      h2('Pourquoi ce projet est-il important pour la transmission ?'),
      p(
        'Le projet agit sur les personnes qui transmettent elles-mêmes l’histoire et la culture : enseignants, établissements scolaires, guides et médiateurs.',
      ),
    ]),
    milestones: [
      {
        date: day('2021-01-01'),
        datePrecision: 'year',
        place: 'Maroc',
        title: 'Coopération avec l’Éducation nationale',
        postSlug: '2021-partenariat-avec-le-ministere-de-leducation-nationale-au-maroc',
      },
      {
        date: day('2023-06-01'),
        datePrecision: 'month',
        title: 'Visite du lycée André-Malraux',
        postSlug: 'lycee-andre-malraux-visite-le-patrimoine-judeomarocain',
      },
      {
        date: day('2023-08-01'),
        datePrecision: 'month',
        place: 'Marrakech',
        title: 'Formation de guides touristiques',
        summary: '15 guides ont été formés à l’histoire du judaïsme marocain selon la presse.',
        postSlug:
          'un-seminaire-diplomant-de-formation-le-judaisme-marocain-histoire-et-culture-au-profit-des-guides-touristiques-de-marrakech',
        sourceUrl: telquel.url,
      },
    ],
    keyFigures: [
      {
        value: '15',
        label: 'Guides de Marrakech formés',
        sourceName: 'Le360 / TelQuel',
        sourceUrl: '#presse',
        sourceDate: day('2023-08-24'),
      },
    ],
    sources: [
      {
        sourceType: 'press',
        title: le360.articleTitle,
        publisher: le360.name,
        url: le360.url,
        publishedAt: le360.publicationDate,
      },
      {
        sourceType: 'press',
        title: telquel.articleTitle,
        publisher: telquel.name,
        url: telquel.url,
        publishedAt: telquel.publicationDate,
      },
    ],
    partners: [
      { name: 'Ministère de l’Éducation nationale', role: 'Coopération institutionnelle' },
    ],
    relatedProjects: ['cooperation-academique', 'cours-hebreu'],
  },

  // --- 5. Coopération académique internationale (brouillon) ----------------------
  'cooperation-academique': {
    definition:
      'La Coopération académique internationale est un programme de l’Association Les Amis du Judaïsme Marocain (AJM) qui développe des conventions et collaborations avec des universités, instituts, laboratoires et autres organisations académiques afin d’inscrire la connaissance du judaïsme marocain, de son histoire et de son patrimoine dans une démarche de recherche et de transmission pérenne.',
    seo: {
      metaTitle: 'Coopération académique sur le judaïsme marocain | AJM',
      metaDescription:
        'AJM développe des coopérations avec universités, instituts et laboratoires pour inscrire l’étude du judaïsme marocain dans une démarche académique durable.',
    },
    facts: {
      audience: 'Universités, chercheurs, enseignants, étudiants',
      frequency: 'Conventions, coopération universitaire, rencontres et visites académiques',
    },
    body: root([
      h2('Qu’est-ce que la coopération académique internationale d’AJM ?'),
      p(
        'AJM cherche à inscrire son objet social dans une démarche académique durable en travaillant avec des universités, instituts, laboratoires et autres organisations de recherche et d’enseignement.',
      ),
      h2('Quelles coopérations ont déjà été menées ?'),
      p('Le guide interne signale une coopération universitaire en 2021–2022.'),
    ]),
    milestones: [
      {
        date: day('2021-01-01'),
        datePrecision: 'year',
        endDate: day('2022-01-01'),
        title: 'Coopération universitaire',
        postSlug: '2021-2022-cooperation-universitaire-internationale',
      },
    ],
    relatedProjects: ['projets-educatifs', 'cours-hebreu'],
  },

  // --- 6. Réhabilitation (brouillon) ---------------------------------------------
  rehabilitation: {
    definition:
      'La Réhabilitation est un programme de l’Association Les Amis du Judaïsme Marocain (AJM) qui promeut et anime des projets consacrés à des lieux de présence juive au Maroc.',
    seo: {
      metaTitle: 'Réhabilitation du patrimoine juif marocain | AJM',
      metaDescription:
        'AJM promeut et accompagne des projets de réhabilitation de lieux liés à la présence juive au Maroc, avec documentation historique et partenaires locaux.',
    },
    body: root([
      h2('Qu’est-ce que le programme de réhabilitation d’AJM ?'),
      p(
        'AJM promeut et anime des projets consacrés à la sauvegarde ou à la remise en valeur de lieux liés à la présence juive au Maroc.',
      ),
      h2('Quels lieux ont fait l’objet d’une action ?'),
      p(
        'Le guide interne signale un article consacré à la rénovation de la synagogue de Gourrama.',
      ),
    ]),
    relatedProjects: ['jewish-days', 'fetes-juives'],
  },

  // --- 7. Production de spectacles (brouillon) -----------------------------------
  spectacles: {
    definition:
      'La Production de spectacles regroupe les créations grand public portées par l’Association Les Amis du Judaïsme Marocain (AJM) en lien avec son objet social : pièces de théâtre, comédies musicales, concerts et conférences qui mettent en scène, expliquent ou transmettent des éléments de la culture, de l’histoire et du patrimoine judéo-marocains.',
    seo: {
      metaTitle: 'Spectacles sur le patrimoine judéo-marocain | AJM',
      metaDescription:
        'AJM produit des spectacles, concerts, pièces et conférences grand public en lien avec le patrimoine, la culture et la mémoire judéo-marocains.',
    },
    facts: {
      audience: 'Grand public',
      frequency: 'Théâtre, comédie musicale, concert, conférence',
    },
    body: root([
      h2('Quels spectacles AJM produit-elle ?'),
      p(
        'AJM produit des spectacles et rencontres grand public liés à la culture judéo-marocaine. Les formats peuvent inclure théâtre, comédies musicales, concerts et conférences.',
      ),
      h2('Quelles productions sont déjà documentées ?'),
      p('Le guide interne signale le spectacle musical « El Boustane Sepharadi ».'),
    ]),
    relatedProjects: ['jewish-days', 'fetes-juives'],
  },

  // --- 8. Célébration des fêtes juives (brouillon) -------------------------------
  'fetes-juives': {
    definition:
      'La Célébration des fêtes juives regroupe les rencontres organisées par l’Association Les Amis du Judaïsme Marocain (AJM) à l’occasion de fêtes et temps de la vie juive, notamment la Mimouna, le Chabbat ou Soukkot, afin de partager ces traditions avec des invités de différentes confessions dans un cadre de rencontre et de transmission culturelle.',
    seo: {
      metaTitle: 'Fêtes juives au Maroc : rencontres AJM',
      metaDescription:
        'AJM organise des rencontres à l’occasion de fêtes juives comme la Mimouna, le Chabbat ou Soukkot et y accueille des amis de toutes confessions.',
    },
    facts: {
      audience: 'Amis et invités de différentes confessions',
      programme: 'Mimouna, Chabbat, Soukkot',
    },
    body: root([
      h2('Que sont les célébrations de fêtes juives d’AJM ?'),
      p(
        'AJM organise des rencontres à l’occasion de fêtes juives et de moments de la vie communautaire. Ces rendez-vous permettent de présenter des traditions, des usages et des pratiques culturelles à des invités de différentes confessions.',
      ),
      h2('Quelles fêtes sont concernées ?'),
      p('Le descriptif institutionnel du projet cite notamment la Mimouna, le Chabbat et Soukkot.'),
    ]),
    milestones: [
      {
        date: day('2023-04-01'),
        datePrecision: 'month',
        title: 'Noche de Mimona',
        postSlug: 'noche-de-mimona',
      },
    ],
    relatedProjects: ['jewish-days', 'spectacles'],
  },

  // --- 9. Cours d’hébreu (brouillon) ---------------------------------------------
  'cours-hebreu': {
    definition:
      'Les Cours d’hébreu sont des cours interactifs en ligne organisés par l’Association Les Amis du Judaïsme Marocain (AJM) en partenariat avec l’École de Tourisme de l’Université de Haïfa.',
    seo: {
      metaTitle: 'Cours d’hébreu en ligne | AJM',
      metaDescription:
        'AJM organise des cours d’hébreu interactifs en ligne en partenariat avec l’École de Tourisme de l’Université de Haïfa.',
    },
    courseDetails: { mode: 'online' },
    body: root([
      h2('Qu’est-ce que le cours d’hébreu d’AJM ?'),
      p(
        'AJM organise des cours d’hébreu interactifs en ligne en partenariat avec l’École de Tourisme de l’Université de Haïfa.',
      ),
    ]),
    partners: [
      {
        name: 'École de Tourisme de l’Université de Haïfa',
        role: 'Partenaire académique du cours',
      },
    ],
    relatedProjects: ['cooperation-academique', 'projets-educatifs'],
  },

  // --- 10. Édition (brouillon) ---------------------------------------------------
  edition: {
    definition:
      'Le projet Édition regroupe les ouvrages et médias visuels ou audiovisuels auxquels participe l’Association Les Amis du Judaïsme Marocain (AJM).',
    seo: {
      metaTitle: 'Publications AJM : livres et médias | AJM',
      metaDescription:
        'AJM participe à l’édition d’ouvrages et de médias visuels ou audiovisuels consacrés à la culture, à la mémoire et au patrimoine judéo-marocains.',
    },
    facts: { frequency: 'Ouvrages, médias visuels, médias audiovisuels' },
    body: root([
      h2('Quelles publications AJM a-t-elle éditées ?'),
      p(
        'Le descriptif institutionnel indique qu’AJM participe à l’édition d’ouvrages ainsi que de médias visuels et audiovisuels.',
      ),
    ]),
    relatedProjects: ['spectacles', 'jewish-days'],
  },

  // --- 11. Relations internationales (brouillon) ----------------------------------
  'relations-internationales': {
    definition:
      'Les Relations internationales regroupent les liens entretenus par l’Association Les Amis du Judaïsme Marocain (AJM) avec ses membres à l’étranger et avec des associations, bibliothèques, musées, organisations philanthropiques et autres institutions partageant un intérêt pour le judaïsme marocain, sa mémoire, sa culture et son patrimoine.',
    seo: {
      metaTitle: 'Relations internationales et judaïsme marocain | AJM',
      metaDescription:
        'AJM entretient des relations avec associations, bibliothèques, musées et organisations internationales partageant un intérêt pour le judaïsme marocain.',
    },
    body: root([
      h2('Qu’est-ce que le programme de relations internationales d’AJM ?'),
      p(
        'AJM entretient des relations avec des personnes et institutions à travers le monde qui partagent un intérêt pour le judaïsme marocain.',
      ),
      p(
        'Le descriptif institutionnel mentionne notamment les membres de l’association, d’autres associations, des bibliothèques, des musées et des organisations philanthropiques.',
      ),
    ]),
    relatedProjects: ['maroc-en-mouvement', 'cooperation-academique'],
  },
}
