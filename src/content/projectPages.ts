/**
 * Contenu institutionnel des 10 pages projet fourni par AJM
 * (`docs/content/AJM_pages_projets_par_feuille.xlsx`, une feuille par projet).
 * Seed uniquement, jamais lu directement par le site.
 *
 * Règle éditoriale AJM :
 * - le texte public parle au nom d’AJM et présente directement les faits, activités et objectifs ;
 * - les sources, brochures, articles et documents internes restent dans les champs de preuve et
 *   de traçabilité, sans formules de distance (« selon la documentation », « le guide indique ») ;
 * - aucune date, lieu, modalité, partenaire ou résultat absent des données AJM n’est inventé ;
 * - les consignes internes, TODO et mentions « à confirmer » ne sont pas publiés.
 *
 * Chaque page reste `noindex` tant qu’AJM n’a pas coché « valeur propre » et daté la relecture.
 */
import { day, h2, p, root } from './lexicalSeed'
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

  // --- 3. Le Maroc en Mouvement -------------------------------------------------
  'maroc-en-mouvement': {
    definition:
      'Le Maroc en Mouvement est le programme international de conférences de l’Association Les Amis du Judaïsme Marocain (AJM), lancé en octobre 2012 pour présenter le Maroc contemporain, ses réalités et ses défis politiques, économiques, sociaux et culturels. Il s’adresse aux Marocains du monde ainsi qu’aux citoyens des pays d’accueil intéressés par le Maroc.',
    seo: {
      metaTitle: 'Le Maroc en Mouvement : dialogues internationaux | AJM',
      metaDescription:
        'Depuis 2012, Le Maroc en Mouvement réunit experts marocains et spécialistes locaux autour des réalités, transformations et enjeux du Maroc contemporain.',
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
        'Le Maroc en Mouvement est une série de conférences et de rencontres internationales consacrées au Maroc contemporain. Depuis octobre 2012, AJM organise ces rendez-vous pour présenter les évolutions du Royaume, ouvrir le dialogue sur ses grands enjeux et créer un espace d’échange entre intervenants marocains, spécialistes locaux et publics des pays d’accueil.',
      ),
      p(
        'Le programme s’adresse aux Marocains vivant à l’étranger ainsi qu’aux citoyens des pays d’accueil qui souhaitent mieux connaître le Maroc, son fonctionnement, ses transformations et les questions qui traversent sa société.',
      ),
      h2('Comment se déroulent les rencontres ?'),
      p(
        'Chaque rencontre associe généralement deux ou trois experts venus du Maroc à un nombre comparable de spécialistes du pays d’accueil. Les interventions sont suivies de discussions avec le public, d’une synthèse des échanges et d’un temps de rencontre.',
      ),
      p(
        'Les thèmes sont définis avec les organisations partenaires afin de construire un dialogue directement lié au contexte de chaque ville et aux sujets d’intérêt commun entre le Maroc et le pays d’accueil.',
      ),
      h2('Quels sujets sont abordés ?'),
      p(
        'Le Maroc en Mouvement aborde les grandes dimensions du Maroc contemporain : Constitution, place des femmes, médias, société civile, économie, plans sectoriels de développement, vie culturelle, migrations, coexistence, changement climatique, démocratie, droits humains et sécurité régionale.',
      ),
      p(
        'Le programme met en regard les expériences marocaines et celles des pays d’accueil afin de favoriser une compréhension concrète des réalités du Royaume et des enjeux qu’il partage avec ses partenaires internationaux.',
      ),
      h2('Où Le Maroc en Mouvement a-t-il été organisé ?'),
      p(
        'Le programme a organisé des rencontres à Lyon, Londres, Lisbonne, Montréal, Séville et Almería, puis en Scandinavie à Copenhague, Stockholm et Oslo.',
      ),
      p(
        'En mai 2023, le Scandinavia–Morocco Dialogue s’est tenu à Copenhague le 8 mai, à Stockholm le 10 mai et à Oslo le 12 mai. Les échanges ont porté sur le nouveau modèle de développement du Maroc, le changement climatique, la démocratie, les droits humains, la sécurité régionale et la lutte contre l’extrémisme.',
      ),
      h2('Avec quels partenaires AJM organise-t-elle ces rencontres ?'),
      p(
        'AJM construit Le Maroc en Mouvement avec des partenaires institutionnels, académiques et locaux. La série Scandinavie 2023 a bénéficié du soutien du Ministère des Affaires étrangères, de la Coopération africaine et des Marocains résidant à l’étranger ainsi que de la Fondation Hassan II pour les Marocains résidant à l’étranger.',
      ),
      p(
        'À Copenhague, AJM a travaillé avec le Danish Council for Relations ; à Stockholm, la rencontre s’est tenue à Stockholm University ; à Oslo, elle a été organisée avec le Norwegian Institute of International Affairs (NUPI).',
      ),
      h2('L’objectif du programme'),
      p(
        'Le Maroc en Mouvement contribue à faire connaître un Maroc moderne, multiculturel et ouvert au dialogue. Le programme rapproche les publics du Maroc réel, de ses institutions, de sa société et de ses transformations en donnant la parole à des acteurs directement engagés dans les sujets abordés.',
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

  // --- 4. Coopération pour projets éducatifs -------------------------------------
  'projets-educatifs': {
    definition:
      'La Coopération pour projets éducatifs est le programme de l’Association Les Amis du Judaïsme Marocain (AJM) consacré à la transmission de la culture judéo-marocaine dans le champ éducatif. AJM travaille avec les institutions, les établissements scolaires et les professionnels de la médiation pour intégrer cette histoire dans les apprentissages, les visites et les formations.',
    seo: {
      metaTitle: 'Projets éducatifs : transmettre le judaïsme marocain | AJM',
      metaDescription:
        'AJM développe des projets éducatifs, visites et formations pour transmettre l’histoire et la culture judéo-marocaines aux élèves, enseignants et médiateurs.',
    },
    facts: {
      audience: 'Élèves, enseignants, professionnels de la médiation et du tourisme',
    },
    body: root([
      h2('Quel est le rôle d’AJM dans les projets éducatifs ?'),
      p(
        'AJM développe des actions éducatives pour inscrire la culture judéo-marocaine dans la transmission de l’histoire nationale. Le programme associe coopération institutionnelle, visites pédagogiques, rencontres et formations destinées aux personnes qui enseignent, expliquent ou transmettent ce patrimoine.',
      ),
      p(
        'AJM collabore avec le Ministère de l’Éducation nationale pour l’introduction d’éléments de la culture judéo-marocaine dans les programmes officiels.',
      ),
      h2('Quelles actions sont menées ?'),
      p(
        'En 2021, AJM a engagé une coopération avec l’Éducation nationale. En juin 2023, le lycée André-Malraux a participé à une visite consacrée au patrimoine judéo-marocain. AJM organise également des formations pour les professionnels de la médiation et du tourisme.',
      ),
      h2('La formation des guides touristiques'),
      p(
        'En août 2023, AJM a organisé à Marrakech une formation consacrée à l’histoire du judaïsme marocain au profit de quinze guides touristiques. Cette action renforce la qualité de la transmission du patrimoine auprès des visiteurs et des publics qui découvrent les lieux de mémoire juifs du Maroc.',
      ),
      h2('Pourquoi agir dans l’éducation ?'),
      p(
        'La transmission du patrimoine passe par celles et ceux qui le racontent au quotidien. En travaillant avec les enseignants, les établissements scolaires, les guides et les médiateurs, AJM contribue à inscrire la culture judéo-marocaine dans une connaissance partagée de l’histoire du Maroc.',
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
        summary: 'Quinze guides ont été formés à l’histoire du judaïsme marocain.',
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

  // --- 5. Coopération académique internationale ----------------------------------
  'cooperation-academique': {
    definition:
      'La Coopération académique internationale est le programme par lequel l’Association Les Amis du Judaïsme Marocain (AJM) développe des conventions et collaborations avec des universités, instituts, laboratoires et autres organisations académiques. Ces partenariats inscrivent l’étude du judaïsme marocain, de son histoire, de sa culture et de son patrimoine dans une démarche durable de recherche, d’enseignement et de transmission.',
    seo: {
      metaTitle: 'Coopération académique sur le judaïsme marocain | AJM',
      metaDescription:
        'AJM développe des coopérations avec universités, instituts et laboratoires autour de l’étude, de la recherche et de la transmission du judaïsme marocain.',
    },
    facts: {
      audience: 'Universités, chercheurs, enseignants, étudiants',
      frequency: 'Conventions, coopération universitaire, rencontres et visites académiques',
    },
    body: root([
      h2('Qu’est-ce que la coopération académique internationale d’AJM ?'),
      p(
        'AJM développe des relations de coopération avec des universités, des instituts, des laboratoires et des organisations académiques au Maroc et à l’étranger. L’objectif est d’inscrire la connaissance du judaïsme marocain dans un travail durable de recherche, d’enseignement et de transmission.',
      ),
      h2('Quels formats de coopération AJM développe-t-elle ?'),
      p(
        'Le programme prend la forme de conventions, de coopérations universitaires, de rencontres académiques et de visites d’étudiants, de chercheurs et d’enseignants. Il crée des liens entre le travail associatif d’AJM et les institutions qui étudient, enseignent et documentent l’histoire et le patrimoine.',
      ),
      h2('Une coopération universitaire inscrite dans la durée'),
      p(
        'En 2021–2022, AJM a mené une coopération universitaire internationale consacrée au judaïsme marocain. Cette démarche prolonge l’action de l’association dans un cadre académique et favorise la circulation des connaissances entre institutions, enseignants, chercheurs et étudiants.',
      ),
      h2('Pourquoi développer ces partenariats ?'),
      p(
        'La coopération académique permet de donner au patrimoine judéo-marocain une place durable dans la recherche et l’enseignement. Elle rapproche les travaux universitaires des actions de terrain d’AJM et favorise la transmission de cette histoire auprès de nouvelles générations.',
      ),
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

  // --- 6. Réhabilitation ---------------------------------------------------------
  rehabilitation: {
    definition:
      'Le programme Réhabilitation de l’Association Les Amis du Judaïsme Marocain (AJM) est consacré à la préservation et à la remise en valeur de lieux liés à la présence juive au Maroc. AJM promeut et anime ces projets afin de sauvegarder le patrimoine juif marocain matériel et de transmettre l’histoire des sites concernés.',
    seo: {
      metaTitle: 'Réhabilitation du patrimoine juif marocain | AJM',
      metaDescription:
        'AJM agit pour préserver et remettre en valeur les lieux liés à la présence juive au Maroc et transmettre l’histoire de ce patrimoine.',
    },
    body: root([
      h2('Quel est l’objectif du programme Réhabilitation ?'),
      p(
        'AJM agit pour préserver les lieux qui témoignent de la présence juive au Maroc et pour leur redonner une place visible dans le patrimoine national. La réhabilitation concerne des sites porteurs d’histoire, de mémoire et de vie communautaire.',
      ),
      p(
        'Ce travail s’inscrit directement dans la mission d’AJM de préservation du patrimoine juif marocain matériel et de transmission de cette histoire aux générations actuelles et futures.',
      ),
      h2('La rénovation de la synagogue de Gourrama'),
      p(
        'AJM a porté une action de rénovation de la synagogue de Gourrama. Ce projet contribue à préserver un lieu de présence juive et à maintenir son histoire dans la mémoire du territoire.',
      ),
      h2('Préserver des lieux, transmettre une histoire'),
      p(
        'La réhabilitation ne concerne pas seulement les bâtiments. Elle permet aussi de conserver les traces d’une présence juive ancienne au Maroc et de rappeler la place de cette histoire dans le patrimoine commun du pays.',
      ),
    ]),
    relatedProjects: ['jewish-days', 'fetes-juives'],
  },

  // --- 7. Production de spectacles -----------------------------------------------
  spectacles: {
    definition:
      'La Production de spectacles est le programme culturel par lequel l’Association Les Amis du Judaïsme Marocain (AJM) crée et présente au grand public des pièces de théâtre, comédies musicales, concerts et conférences. Ces productions donnent une forme vivante à la culture, à l’histoire, à la mémoire et au patrimoine judéo-marocains.',
    seo: {
      metaTitle: 'Spectacles sur le patrimoine judéo-marocain | AJM',
      metaDescription:
        'AJM produit des pièces, comédies musicales, concerts et conférences qui font vivre la culture, la mémoire et le patrimoine judéo-marocains.',
    },
    facts: {
      audience: 'Grand public',
      frequency: 'Théâtre, comédie musicale, concert, conférence',
    },
    body: root([
      h2('Pourquoi AJM produit-elle des spectacles ?'),
      p(
        'AJM utilise la scène, la musique et la rencontre avec le public comme des moyens de transmission de la culture judéo-marocaine. Les spectacles permettent de faire vivre des récits, des traditions, des mémoires et des expressions artistiques dans un format accessible au grand public.',
      ),
      h2('Quels formats sont proposés ?'),
      p(
        'Le programme comprend des pièces de théâtre, des comédies musicales, des concerts et des conférences en lien avec l’objet de l’association. Chaque format permet d’aborder le patrimoine judéo-marocain par une expérience artistique, culturelle ou pédagogique.',
      ),
      h2('El Boustane Sepharadi'),
      p(
        '« El Boustane Sepharadi » fait partie des productions portées par AJM. Ce spectacle musical s’inscrit dans le travail de l’association pour faire connaître et partager les expressions culturelles liées au patrimoine séfarade et judéo-marocain.',
      ),
      h2('Une transmission par le vivant'),
      p(
        'La production de spectacles complète le travail patrimonial, éducatif et éditorial d’AJM en donnant au public une expérience directe de la culture. Elle crée des moments de rencontre où mémoire, création artistique et transmission se rejoignent.',
      ),
    ]),
    relatedProjects: ['jewish-days', 'fetes-juives'],
  },

  // --- 8. Célébration des fêtes juives -------------------------------------------
  'fetes-juives': {
    definition:
      'La Célébration des fêtes juives est un programme de l’Association Les Amis du Judaïsme Marocain (AJM) qui ouvre des temps de la vie juive à des amis et invités de différentes confessions. À travers la Mimouna, le Chabbat, Soukkot et d’autres rencontres, AJM partage les traditions dans un esprit de transmission, de convivialité et de dialogue.',
    seo: {
      metaTitle: 'Fêtes juives au Maroc : rencontres AJM',
      metaDescription:
        'AJM partage les traditions des fêtes juives, notamment la Mimouna, le Chabbat et Soukkot, avec des amis et invités de différentes confessions.',
    },
    facts: {
      audience: 'Amis et invités de différentes confessions',
      programme: 'Mimouna, Chabbat, Soukkot',
    },
    body: root([
      h2('Pourquoi AJM célèbre-t-elle les fêtes juives ?'),
      p(
        'AJM organise des rencontres à l’occasion des fêtes juives et de moments importants de la vie communautaire afin de partager les traditions, les usages et les pratiques culturelles qui font partie du judaïsme marocain.',
      ),
      p(
        'Ces célébrations accueillent des amis et invités de différentes confessions et créent un espace de convivialité, de découverte et de dialogue autour d’une tradition vécue.',
      ),
      h2('Quelles fêtes sont célébrées ?'),
      p(
        'AJM organise notamment des rencontres autour de la Mimouna, du Chabbat et de Soukkot. Chaque rendez-vous permet de découvrir les gestes, les repas, les chants, les récits et les usages associés à ces moments de la vie juive.',
      ),
      h2('Noche de Mimona'),
      p(
        'En avril 2023, AJM a organisé « Noche de Mimona », une célébration consacrée à la Mimouna. Cette rencontre s’inscrit dans le travail de l’association pour partager les traditions juives marocaines avec un public ouvert et interconfessionnel.',
      ),
      h2('Partager une tradition vivante'),
      p(
        'La célébration des fêtes juives permet de transmettre le patrimoine immatériel par l’expérience directe. Elle fait découvrir une culture à travers ses pratiques vivantes et renforce les liens entre les personnes qui y participent.',
      ),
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

  // --- 9. Cours d’hébreu ---------------------------------------------------------
  'cours-hebreu': {
    definition:
      'Les Cours d’hébreu sont un programme d’enseignement interactif en ligne organisé par l’Association Les Amis du Judaïsme Marocain (AJM) en partenariat avec l’École de Tourisme de l’Université de Haïfa. Les séances se déroulent à distance et offrent un cadre structuré pour l’apprentissage de l’hébreu au sein des activités de l’association.',
    seo: {
      metaTitle: 'Cours d’hébreu en ligne | AJM',
      metaDescription:
        'AJM organise des cours d’hébreu interactifs en ligne en partenariat avec l’École de Tourisme de l’Université de Haïfa.',
    },
    courseDetails: { mode: 'online' },
    body: root([
      h2('Qu’est-ce que le programme de cours d’hébreu ?'),
      p(
        'AJM organise des cours d’hébreu interactifs en ligne dans le cadre de ses activités de transmission. Le format à distance permet de suivre les séances en ligne et d’intégrer l’apprentissage de la langue dans un programme accessible depuis différents lieux.',
      ),
      h2('Un partenariat avec l’Université de Haïfa'),
      p(
        'Les cours sont organisés en partenariat avec l’École de Tourisme de l’Université de Haïfa. Cette coopération inscrit l’enseignement de l’hébreu dans les relations académiques et internationales développées par AJM.',
      ),
      h2('L’hébreu dans les activités d’AJM'),
      p(
        'L’apprentissage de l’hébreu complète les actions culturelles, patrimoniales et éducatives de l’association. Il constitue l’un des moyens par lesquels AJM crée des passerelles entre langue, culture, histoire et transmission.',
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

  // --- 10. Édition ---------------------------------------------------------------
  edition: {
    definition:
      'Le projet Édition de l’Association Les Amis du Judaïsme Marocain (AJM) regroupe sa participation à l’édition d’ouvrages ainsi qu’à la production de médias visuels et audiovisuels. Il prolonge le travail de transmission de l’association en diffusant des contenus consacrés à la culture, à la mémoire et au patrimoine judéo-marocains.',
    seo: {
      metaTitle: 'Publications AJM : livres et médias | AJM',
      metaDescription:
        'AJM participe à l’édition d’ouvrages et à la production de médias visuels et audiovisuels consacrés à la culture et au patrimoine judéo-marocains.',
    },
    facts: { frequency: 'Ouvrages, médias visuels, médias audiovisuels' },
    body: root([
      h2('Qu’est-ce que le projet Édition ?'),
      p(
        'AJM participe à l’édition d’ouvrages et à la production de médias visuels et audiovisuels en lien avec la culture, la mémoire et le patrimoine judéo-marocains. Ces supports permettent de conserver, organiser et diffuser des contenus au-delà des événements et des rencontres.',
      ),
      h2('Quels formats sont concernés ?'),
      p(
        'Le projet couvre les ouvrages imprimés ainsi que les supports visuels et audiovisuels. Il permet à AJM d’adapter la transmission à différents usages : lecture, image, documentation, diffusion culturelle et contenus destinés au public.',
      ),
      h2('Éditer pour transmettre'),
      p(
        'L’édition prolonge le travail de mémoire de l’association en donnant une forme durable aux contenus consacrés au judaïsme marocain. Elle complète les projets éducatifs, les spectacles, les rencontres et les actions patrimoniales d’AJM.',
      ),
    ]),
    relatedProjects: ['spectacles', 'jewish-days'],
  },

  // --- 11. Relations internationales ----------------------------------------------
  'relations-internationales': {
    definition:
      'Les Relations internationales regroupent les liens entretenus par l’Association Les Amis du Judaïsme Marocain (AJM) à travers le monde avec ses membres, d’autres associations, des bibliothèques, des musées et des organisations philanthropiques. Ce réseau réunit des acteurs qui partagent un intérêt pour le judaïsme marocain, sa mémoire, sa culture et son patrimoine.',
    seo: {
      metaTitle: 'Relations internationales et judaïsme marocain | AJM',
      metaDescription:
        'AJM développe à travers le monde un réseau de relations avec associations, bibliothèques, musées et organisations engagés autour du judaïsme marocain.',
    },
    body: root([
      h2('Qu’est-ce que le programme de relations internationales d’AJM ?'),
      p(
        'AJM entretient à travers le monde des relations avec ses membres et avec des organisations qui partagent son intérêt pour le judaïsme marocain. Ces liens inscrivent l’action de l’association dans un réseau international de personnes et d’institutions engagées autour de cette histoire et de ce patrimoine.',
      ),
      h2('Avec quels types d’organisations AJM travaille-t-elle ?'),
      p(
        'Les relations internationales d’AJM associent notamment d’autres associations, des bibliothèques, des musées et des organisations philanthropiques. Elles mettent en contact des acteurs aux profils différents mais réunis par un intérêt commun pour la culture et le patrimoine juifs marocains.',
      ),
      h2('Pourquoi développer un réseau international ?'),
      p(
        'Le judaïsme marocain appartient à une histoire qui se prolonge bien au-delà des frontières du Royaume à travers les communautés marocaines établies dans de nombreux pays. Les relations internationales permettent à AJM de maintenir ces liens et de faire circuler les initiatives, les connaissances et les projets.',
      ),
      h2('Un prolongement naturel de l’action d’AJM'),
      p(
        'Ce réseau complète les programmes de conférences, de coopération académique, d’éducation et de transmission culturelle. Il permet à AJM de relier les acteurs qui partagent la même volonté de préserver et de faire connaître le patrimoine judéo-marocain.',
      ),
    ]),
    relatedProjects: ['maroc-en-mouvement', 'cooperation-academique'],
  },
}
