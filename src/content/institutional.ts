/**
 * Contenu institutionnel de référence (docs/specs/09_CONTENT.md).
 *
 * ⚠️ Texte institutionnel à utiliser EXACTEMENT — ne pas reformuler sans instruction AJM.
 * (La coquille « péservation » est celle du texte fourni ; à corriger uniquement sur validation AJM.)
 *
 * Les versions EN / AR / HE ne sont pas inventées : tant qu’une traduction validée
 * n’est pas fournie (TODO(AJM)), le texte français est affiché avec `lang="fr"`.
 */
import type { Locale } from '@/lib/i18n/config'

type Localized = { fr: string } & Partial<Record<Exclude<Locale, 'fr'>, string>>

export const institutionalText: Localized = {
  fr: 'L’association « les Amis du Judaïsme Marocain A.J.M. » à but non lucratif, a été créée en 2016 par un groupe de citoyens marocains juifs et musulmans animés par le devoir de mémoire envers une communauté juive marocaine deux fois millénaire, aujourd’hui pratiquement disparue sur le territoire national. Cette association œuvre pour la péservation du patrimoine juif marocain matériel et immatériel. Elle s’attache à faire connaître aux marocains d’aujourd’hui, au Maroc comme à l’étranger, la culture judéo-marocaine et sa place dans l’histoire nationale. La promotion de l’image d’un Maroc moderne, multiculturel, tolérant est aussi l’un de ses objectifs.',
}

export const heroTitle: Localized = {
  fr: 'Préservation et promotion du patrimoine Judéo-Marocain',
}

/**
 * Accroche du hero, titre de la section « L’association » et axes : textes de travail repris des
 * maquettes HTML validées pour la refonte (dérivés du texte institutionnel et de la liste des
 * projets, aucune information ajoutée). TODO(AJM): valider ces formulations et leurs traductions.
 */
export const heroLede: Localized = {
  fr: 'Créée en 2016 par des citoyens marocains juifs et musulmans, l’association œuvre pour la mémoire d’une communauté juive marocaine deux fois millénaire.',
}

export const associationHeading: Localized = {
  fr: 'Le devoir de mémoire envers une communauté deux fois millénaire',
}

/** Année de création (texte institutionnel). */
export const foundingYear = 2016

export const associationAxes: Array<{
  icon: 'home-2' | 'music-note-circle' | 'user-collaborate-group' | 'feather-pen' | 'earth-1'
  title: Localized
  text: Localized
}> = [
  {
    icon: 'home-2',
    title: { fr: 'Patrimoine matériel' },
    text: { fr: 'Lieux, bâtis et objets à sauvegarder et réhabiliter.' },
  },
  {
    icon: 'music-note-circle',
    title: { fr: 'Patrimoine immatériel' },
    text: { fr: 'Mémoire orale, musique, langues, fêtes et traditions.' },
  },
  {
    icon: 'user-collaborate-group',
    title: { fr: 'Transmission' },
    text: { fr: 'Faire connaître la culture judéo-marocaine aux nouvelles générations.' },
  },
  {
    icon: 'feather-pen',
    title: { fr: 'Recherche et publications' },
    text: { fr: 'Coopérations académiques, documentation et ouvrages.' },
  },
  {
    icon: 'earth-1',
    title: { fr: 'Relations internationales' },
    text: { fr: 'Échanges avec les institutions et les communautés à l’étranger.' },
  },
]

/**
 * Le texte institutionnel en paragraphes, sans modifier un seul mot : la première phrase (présentation)
 * puis la suite (missions), comme dans la maquette.
 */
export function institutionalParagraphs(text: string): string[] {
  const at = text.indexOf(' Cette association ')
  return at > 0 ? [text.slice(0, at), text.slice(at + 1)] : [text]
}

/** Retourne le texte dans la locale demandée, ou le français (avec sa langue réelle). */
export function pickLocalized(value: Localized, locale: Locale): { text: string; lang: Locale } {
  const localized = value[locale as Exclude<Locale, 'fr'>]
  if (locale !== 'fr' && localized) return { text: localized, lang: locale }
  return { text: value.fr, lang: 'fr' }
}

/**
 * Données initiales des 11 projets officiels (seed Payload uniquement — jamais lues par le site).
 * Icônes : correspondance des maquettes HTML. `legacyIcon` = icône du premier seed, remplacée au
 * prochain seed seulement si l’éditeur ne l’a pas modifiée.
 * Slugs, `schemaType` et `familyLabel` : mission D-06 §8.1 (slugs renommés par la migration
 * `20261211_193534_rename_project_slugs`). Noms, ordre et descriptions : 09_CONTENT (inchangés).
 */
export const projectSeeds = [
  {
    order: 1,
    slug: 'madem',
    schemaType: 'Project',
    familyLabel: 'Programme',
    shortName: 'MADEM',
    icon: 'passport-globe',
    legacyIcon: 'airport-plane',
    name: 'Le Maroc aujourd’hui et demain (MADEM)',
    description:
      'L’association organise régulièrement des voyages d’étude pour une vingtaine de jeunes juifs d’origine marocaine résidant à l’étranger et soucieux de connaître le pays de leurs ancêtres sous ses différents aspects, politique, économique, social, culturel et religieux.',
  },
  {
    order: 2,
    slug: 'maroc-en-mouvement',
    schemaType: 'Project',
    familyLabel: 'Programme',
    icon: 'megaphone-1',
    legacyIcon: 'presentation',
    name: 'Le Maroc en Mouvement',
    description:
      'L’association organise régulièrement auprès des Marocains du monde et des citoyens des pays d’accueil, des réunions d’information sur le Maroc actuel avec ses réalités et ses défis.',
  },
  {
    order: 3,
    slug: 'jewish-days',
    schemaType: 'EventSeries',
    familyLabel: 'Série d’événements',
    icon: 'tickets',
    legacyIcon: 'music-note-circle',
    name: 'Jewish Days',
    description:
      'L’Association organise annuellement dans différentes villes du Royaume les « Jewish days », ensemble d’activités culturelles (conférences, visites de lieux de culte, projections de films, concerts, spectacles, expositions...) pour promouvoir la culture judéo-marocaine.',
  },
  {
    order: 4,
    slug: 'relations-internationales',
    schemaType: 'Project',
    familyLabel: 'Programme',
    icon: 'earth-1',
    name: 'Relations internationales',
    description:
      'L’association entretient, à travers le monde, d’étroites relations avec ses propres membres, avec d’autres associations, des bibliothèques, des musées, des organisations philanthropiques, ayant le même intérêt que le sien pour le judaïsme marocain.',
  },
  {
    order: 5,
    slug: 'cooperation-academique',
    schemaType: 'Project',
    familyLabel: 'Programme',
    icon: 'graduation-cap',
    name: 'Coopération académique internationale',
    description:
      "L'association s'implique dans des conventions de coopération internationales avec des organisations académiques (universités, instituts, laboratoires, etc.) afin d'ancrer son objet social dans une démarche académique pérenne.",
  },
  {
    order: 6,
    slug: 'projets-educatifs',
    schemaType: 'Project',
    familyLabel: 'Programme',
    icon: 'school',
    name: 'Coopération pour projets éducatifs',
    description:
      'L’association collabore avec le Ministère de l’Education Nationale au Maroc pour l’introduction d’éléments de la culture judéo-marocaine dans les programmes officiels du Ministère.',
  },
  {
    order: 7,
    slug: 'edition',
    schemaType: 'Project',
    familyLabel: 'Publications',
    icon: 'book-reading',
    name: 'Édition',
    description:
      'L’association participe à l’édition d’ouvrages, de médias visuels et audio-visuels.',
  },
  {
    order: 8,
    slug: 'rehabilitation',
    schemaType: 'Project',
    familyLabel: 'Programme',
    icon: 'screwdriver-wrench',
    legacyIcon: 'watchtower-castle',
    name: 'Réhabilitation',
    description:
      'L’association promeut et anime de nombreux projets de réhabilitation de lieux de présence juive au Maroc.',
  },
  {
    order: 9,
    slug: 'spectacles',
    schemaType: 'EventSeries',
    familyLabel: 'Série d’événements',
    icon: 'theater-mask',
    name: 'Production de spectacles',
    description:
      'L’Association produit des spectacles grand public (pièces de théâtre, comédies musicales, concerts) et conférences en relation avec son objet social.',
  },
  {
    order: 10,
    slug: 'cours-hebreu',
    schemaType: 'Course',
    familyLabel: 'Cours',
    icon: 'dictionary-language-book',
    name: 'Cours d’hébreu',
    description:
      'L’association organise des cours d’hébreu interactifs en ligne, en partenariat avec l’École de Tourisme de l’Université de Haïfa.',
  },
  {
    order: 11,
    slug: 'fetes-juives',
    schemaType: 'EventSeries',
    familyLabel: 'Série d’événements',
    icon: 'calendar-mark',
    legacyIcon: 'party-popper',
    name: 'Célébration des fêtes juives',
    description:
      'L’association accueille ses amis de toutes confessions à l’occasion des fêtes juives (Mimouna, Shabbat, Soukkot...).',
  },
] as const

/** Coordonnées initiales (seed des Réglages du site). */
export const contactSeed = {
  officeAddress: '8 rue, Abou Inane\n10000 Rabat - Maroc',
  // TODO(AJM): quartier reçu corrompu (« Youssou a ») — non affiché tant que non validé.
  headOfficeAddress:
    'Av. Ouled Mrah, résidence Dar Fatouma Imm. B, appt.15,\nquartier Youssou a, Rabat - Maroc',
  headOfficeConfirmed: false,
  phone: '+212 (0) 537 70 84 52',
  email: 'ajm.maroc@hotmail.com',
}

/** Attributs `lang` / `dir` d’un texte affiché en repli français sur une page d’une autre langue. */
export function fallbackAttrs(
  picked: { lang: Locale },
  locale: Locale,
): { lang?: string; dir?: 'ltr' } {
  return picked.lang !== locale ? { lang: picked.lang, dir: 'ltr' } : {}
}
