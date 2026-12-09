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
 * Axes de l’AJM, repris du texte institutionnel (aucune information ajoutée).
 * TODO(AJM): valider les libellés courts.
 */
export const associationAxes: Array<{
  icon: 'shield-1' | 'home-2' | 'book-reading' | 'earth-1'
  label: Localized
}> = [
  { icon: 'shield-1', label: { fr: 'Devoir de mémoire' } },
  {
    icon: 'home-2',
    label: { fr: 'Préservation du patrimoine juif marocain matériel et immatériel' },
  },
  {
    icon: 'book-reading',
    label: { fr: 'Faire connaître la culture judéo-marocaine, au Maroc comme à l’étranger' },
  },
  { icon: 'earth-1', label: { fr: 'Promotion d’un Maroc moderne, multiculturel et tolérant' } },
]

/** Retourne le texte dans la locale demandée, ou le français (avec sa langue réelle). */
export function pickLocalized(value: Localized, locale: Locale): { text: string; lang: Locale } {
  const localized = value[locale as Exclude<Locale, 'fr'>]
  if (locale !== 'fr' && localized) return { text: localized, lang: locale }
  return { text: value.fr, lang: 'fr' }
}

/** Données initiales des 11 projets officiels (seed Payload uniquement — jamais lues par le site). */
export const projectSeeds = [
  {
    order: 1,
    slug: 'madem',
    icon: 'airport-plane',
    name: 'Le Maroc aujourd’hui et demain (MADEM)',
    description:
      'L’association organise régulièrement des voyages d’étude pour une vingtaine de jeunes juifs d’origine marocaine résidant à l’étranger et soucieux de connaître le pays de leurs ancêtres sous ses différents aspects, politique, économique, social, culturel et religieux.',
  },
  {
    order: 2,
    slug: 'maroc-en-mouvement',
    icon: 'presentation',
    name: 'Le Maroc en Mouvement',
    description:
      'L’association organise régulièrement auprès des Marocains du monde et des citoyens des pays d’accueil, des réunions d’information sur le Maroc actuel avec ses réalités et ses défis.',
  },
  {
    order: 3,
    slug: 'jewish-days',
    icon: 'music-note-circle',
    name: 'Jewish Days',
    description:
      'L’Association organise annuellement dans différentes villes du Royaume les « Jewish days », ensemble d’activités culturelles (conférences, visites de lieux de culte, projections de films, concerts, spectacles, expositions...) pour promouvoir la culture judéo-marocaine.',
  },
  {
    order: 4,
    slug: 'relations-internationales',
    icon: 'earth-1',
    name: 'Relations internationales',
    description:
      'L’association entretient, à travers le monde, d’étroites relations avec ses propres membres, avec d’autres associations, des bibliothèques, des musées, des organisations philanthropiques, ayant le même intérêt que le sien pour le judaïsme marocain.',
  },
  {
    order: 5,
    slug: 'cooperation-academique-internationale',
    icon: 'graduation-cap',
    name: 'Coopération académique internationale',
    description:
      "L'association s'implique dans des conventions de coopération internationales avec des organisations académiques (universités, instituts, laboratoires, etc.) afin d'ancrer son objet social dans une démarche académique pérenne.",
  },
  {
    order: 6,
    slug: 'cooperation-projets-educatifs',
    icon: 'school',
    name: 'Coopération pour projets éducatifs',
    description:
      'L’association collabore avec le Ministère de l’Education Nationale au Maroc pour l’introduction d’éléments de la culture judéo-marocaine dans les programmes officiels du Ministère.',
  },
  {
    order: 7,
    slug: 'edition',
    icon: 'book-reading',
    name: 'Édition',
    description:
      'L’association participe à l’édition d’ouvrages, de médias visuels et audio-visuels.',
  },
  {
    order: 8,
    slug: 'rehabilitation',
    icon: 'watchtower-castle',
    name: 'Réhabilitation',
    description:
      'L’association promeut et anime de nombreux projets de réhabilitation de lieux de présence juive au Maroc.',
  },
  {
    order: 9,
    slug: 'production-spectacles',
    icon: 'theater-mask',
    name: 'Production de spectacles',
    description:
      'L’Association produit des spectacles grand public (pièces de théâtre, comédies musicales, concerts) et conférences en relation avec son objet social.',
  },
  {
    order: 10,
    slug: 'cours-hebreu',
    icon: 'dictionary-language-book',
    name: 'Cours d’hébreu',
    description:
      'L’association organise des cours d’hébreu interactifs en ligne, en partenariat avec l’École de Tourisme de l’Université de Haïfa.',
  },
  {
    order: 11,
    slug: 'celebration-fetes-juives',
    icon: 'party-popper',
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
