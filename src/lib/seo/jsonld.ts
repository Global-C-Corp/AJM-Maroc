import { availableLocales } from '@/lib/data/availability'
import type { DocumentView } from '@/lib/documents/data'
import { absoluteUrl, toImage } from '@/lib/data/media'
import { partialIsoDate } from '@/lib/format'
import { localeMeta, type Locale } from '@/lib/i18n/config'
import { postPath } from '@/lib/i18n/routes'
import type { Post, Project, SiteSetting } from '@/payload-types'

import { ORG_ID, WEBSITE_ID, documentUrl, projectId } from './ids'

/**
 * Données structurées (D-06 §6.2). Builders purs : aucune requête, aucun effet de bord.
 * Le rendu (`<JsonLd>`) échappe `<` en `<`. Jamais de `FAQPage` ni de `HowTo`.
 *
 * Chaque page émet un seul document `@graph` ; l’organisation n’est décrite en entier que sur
 * l’accueil, et seulement référencée (`@id`) ailleurs.
 */
export type JsonLdNode = Record<string, unknown>

type Maybe<T> = T | null | undefined | false

/** Retire les clés vides (`undefined`, `null`, chaîne vide, tableau vide). */
function compact<T extends JsonLdNode>(node: T): T {
  const out: JsonLdNode = {}
  for (const [key, value] of Object.entries(node)) {
    if (value === undefined || value === null || value === '') continue
    if (Array.isArray(value) && value.length === 0) continue
    out[key] = value
  }
  return out as T
}

const ref = (id: string) => ({ '@id': id })

/** Date seule (AAAA-MM-JJ) : les dates éditoriales sont saisies au jour près. */
export function day(value: string | null | undefined): string | undefined {
  if (!value) return undefined
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? undefined : date.toISOString().slice(0, 10)
}

const text = (value: string | null | undefined) => value?.replace(/\s+/g, ' ').trim() || undefined

/**
 * Sérialisation pour `<script type="application/ld+json">` : tout `<` devient `\u003c`, si bien
 * qu’aucun contenu éditorial ne peut fermer la balise (`</script>`) ni ouvrir un commentaire HTML.
 */
export function serializeJsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, '\\u003c')
}

/** Document unique regroupant les nœuds d’une page. */
export function graph(...nodes: Array<Maybe<JsonLdNode> | Array<Maybe<JsonLdNode>>>): JsonLdNode {
  const flat = nodes.flat().filter((node): node is JsonLdNode => Boolean(node))
  return { '@context': 'https://schema.org', '@graph': flat }
}

/* -------------------------------------------------------------------------------------------- */
/* Organisation et site                                                                          */
/* -------------------------------------------------------------------------------------------- */

/** Faits institutionnels de l’association (mission D-06 §6.2). */
export const ORGANIZATION = {
  name: 'Association Les Amis du Judaïsme Marocain',
  alternateName: ['AJM', 'AAJM', 'Association des amis du judaïsme marocain'],
  address: {
    streetAddress: '8 rue Abou Inane',
    postalCode: '10000',
    addressLocality: 'Rabat',
    addressCountry: 'MA',
  },
  telephone: '+212537708452',
  email: 'ajm.maroc@hotmail.com',
  foundingDate: '2016',
} as const

const isHttpUrl = (value: unknown): value is string =>
  typeof value === 'string' && /^https?:\/\/\S+$/i.test(value)

/**
 * `NGO` — accueil seulement ; `sameAs` depuis les réseaux renseignés (aucun inventé). Téléphone et
 * e-mail suivent les Réglages du site (même source que le pied de page) ; les faits de la mission
 * servent de repli. L’adresse reste celle de la mission : les Réglages la stockent en texte libre,
 * non structurable en `PostalAddress`.
 */
export function organization(
  settings: Pick<SiteSetting, 'organizationLogo' | 'socialProfiles'> & {
    contact?: Pick<NonNullable<SiteSetting['contact']>, 'phone' | 'email'> | null
  },
) {
  const logo = toImage(settings.organizationLogo)
  const sameAs = (settings.socialProfiles ?? []).map((p) => p.url).filter(isHttpUrl)
  return compact({
    '@type': 'NGO',
    '@id': ORG_ID(),
    name: ORGANIZATION.name,
    alternateName: [...ORGANIZATION.alternateName],
    url: absoluteUrl('/'),
    logo: logo && !logo.isVideo ? absoluteUrl(logo.src) : undefined,
    address: { '@type': 'PostalAddress', ...ORGANIZATION.address },
    telephone: text(settings.contact?.phone) ?? ORGANIZATION.telephone,
    email: text(settings.contact?.email) ?? ORGANIZATION.email,
    foundingDate: ORGANIZATION.foundingDate,
    sameAs,
  })
}

/** `WebSite` — un seul `@id` pour toutes les langues publiques. Pas de `SearchAction` (aucune recherche). */
export function website(args: { name: string; url: string; locales: Locale[] }) {
  return compact({
    '@type': 'WebSite',
    '@id': WEBSITE_ID(),
    name: args.name,
    url: args.url,
    inLanguage: args.locales.map((l) => localeMeta[l].hreflang),
    publisher: ref(ORG_ID()),
  })
}

/* -------------------------------------------------------------------------------------------- */
/* Pages                                                                                         */
/* -------------------------------------------------------------------------------------------- */

export function breadcrumb(items: Array<{ name: string; path: string }>, id?: string) {
  return compact({
    '@type': 'BreadcrumbList',
    '@id': id,
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: absoluteUrl(item.path),
    })),
  })
}

/** Liste d’articles (ordre décroissant de publication, tel que fourni). */
export function itemList(items: Array<{ name: string; url: string }>, id?: string) {
  if (items.length === 0) return null
  return compact({
    '@type': 'ItemList',
    '@id': id,
    itemListOrder: 'https://schema.org/ItemListOrderDescending',
    numberOfItems: items.length,
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      url: item.url,
      name: item.name,
    })),
  })
}

export function webPage(args: {
  url: string
  name: string
  description?: string | null
  locale: Locale
  mainEntityId?: string
  breadcrumbId?: string
  dateModified?: string | null
  type?: 'WebPage' | 'CollectionPage'
}) {
  return compact({
    '@type': args.type ?? 'WebPage',
    '@id': args.url,
    url: args.url,
    name: args.name,
    description: text(args.description),
    inLanguage: localeMeta[args.locale].hreflang,
    isPartOf: ref(WEBSITE_ID()),
    publisher: ref(ORG_ID()),
    mainEntity: args.mainEntityId ? ref(args.mainEntityId) : undefined,
    breadcrumb: args.breadcrumbId ? ref(args.breadcrumbId) : undefined,
    dateModified: args.dateModified ?? undefined,
  })
}

/* -------------------------------------------------------------------------------------------- */
/* Projets                                                                                       */
/* -------------------------------------------------------------------------------------------- */

type Place = { name: string; city?: string | null; country?: string | null }

function place(p: Place) {
  const address = compact({
    '@type': 'PostalAddress',
    addressLocality: text(p.city),
    addressCountry: text(p.country),
  })
  return compact({
    '@type': 'Place',
    name: p.name,
    address: Object.keys(address).length > 1 ? address : undefined,
  })
}

/**
 * URL publique de l’article lié à une étape : dans la langue de la page si l’article y est
 * public, sinon en français ; `null` si l’article n’est pas public.
 */
export function publicPostUrl(post: unknown, locale: Locale): string | null {
  if (typeof post !== 'object' || post === null || !('slug' in post)) return null
  const p = post as Post
  const locales = availableLocales(p)
  if (locales.length === 0) return null
  return absoluteUrl(postPath(locales.includes(locale) ? locale : 'fr', p.slug))
}

const courseModes = { onsite: 'Onsite', online: 'Online', mixed: 'Blended' } as const

/**
 * Entité d’un projet selon `schemaType` (`EventSeries`, `Project`, `Course`) ; un projet
 * d’édition ajoute une `ItemList` de `Book`. `@id` toujours sur l’URL française.
 * `funder` / `sponsor` ne sont pas émis : aucun champ ne porte ce rôle sourcé.
 */
export function projectEntity(args: {
  project: Project
  locale: Locale
  /** URL absolue de la page projet dans la langue courante. */
  url: string
  /** `@id` des documents PDF du projet (`DigitalDocument`), quel que soit `schemaType`. */
  subjectOf?: string[]
}): JsonLdNode[] {
  const { project, locale, url } = args
  const id = projectId(project.slug)
  const description = text(project.definition) ?? text(project.description)
  const places = (project.facts?.places ?? []).map(place)
  const logo = toImage(project.logo)
  const logoUrl = logo && !logo.isVideo ? absoluteUrl(logo.src) : undefined
  const subjectOf = (args.subjectOf ?? []).map(ref)
  const common = { '@id': id, name: project.name, description, url, subjectOf }

  let entity: JsonLdNode
  switch (project.schemaType) {
    case 'EventSeries': {
      const subEvent = (project.milestones ?? []).map((m) =>
        compact({
          '@type': 'Event',
          name: m.title,
          startDate: partialIsoDate(m.date, m.datePrecision),
          endDate: partialIsoDate(m.endDate, m.datePrecision),
          eventAttendanceMode: m.place
            ? 'https://schema.org/OfflineEventAttendanceMode'
            : undefined,
          location: m.place ? place({ name: m.place }) : undefined,
          url: publicPostUrl(m.post, locale) ?? (isHttpUrl(m.sourceUrl) ? m.sourceUrl : undefined),
        }),
      )
      entity = compact({
        '@type': 'EventSeries',
        ...common,
        image: logoUrl,
        startDate: day(project.facts?.since),
        eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
        location: places,
        organizer: ref(ORG_ID()),
        subEvent,
      })
      break
    }
    case 'Course': {
      const details = project.courseDetails
      const instance = compact({
        '@type': 'CourseInstance',
        courseMode: details?.mode ? courseModes[details.mode] : undefined,
        location: text(details?.place),
        courseSchedule: text(details?.schedule)
          ? { '@type': 'Schedule', description: text(details?.schedule) }
          : undefined,
      })
      entity = compact({
        '@type': 'Course',
        ...common,
        image: logoUrl,
        provider: ref(ORG_ID()),
        hasCourseInstance: Object.keys(instance).length > 1 ? instance : undefined,
      })
      break
    }
    default:
      entity = compact({
        '@type': 'Project',
        ...common,
        logo: logoUrl,
        parentOrganization: ref(ORG_ID()),
        foundingDate: day(project.facts?.since),
        location: places,
      })
  }

  const books = project.hasPublications ? (project.publications ?? []) : []
  const publications = books.length
    ? compact({
        '@type': 'ItemList',
        '@id': `${url}#publications`,
        about: ref(id),
        numberOfItems: books.length,
        itemListElement: books.map((book, index) => ({
          '@type': 'ListItem',
          position: index + 1,
          item: compact({
            '@type': 'Book',
            name: book.title,
            isbn: text(book.isbn),
            datePublished: day(book.datePublished),
            url: isHttpUrl(book.url) ? book.url : undefined,
          }),
        })),
      })
    : null

  return publications ? [entity, publications] : [entity]
}

/* -------------------------------------------------------------------------------------------- */
/* Articles                                                                                      */
/* -------------------------------------------------------------------------------------------- */

export type ArticleAuthor = { name: string; jobTitle?: string | null }

const projectOf = (post: Post): Project | null =>
  typeof post.project === 'object' && post.project ? post.project : null

/** `Article` (D16) : auteur nommé sinon l’organisation, `about` → entité du projet. */
export function article(args: {
  post: Post
  locale: Locale
  url: string
  image: string
  description?: string | null
  author?: ArticleAuthor | null
}) {
  const { post, locale, url } = args
  const project = projectOf(post)
  const author = args.author?.name
    ? compact({ '@type': 'Person', name: args.author.name, jobTitle: text(args.author.jobTitle) })
    : ref(ORG_ID())
  return compact({
    '@type': 'Article',
    '@id': `${url}#article`,
    headline: post.title,
    description: text(args.description),
    inLanguage: localeMeta[locale].hreflang,
    mainEntityOfPage: url,
    url,
    image: [args.image],
    datePublished: post.publishedAt ?? undefined,
    dateModified: post.updatedAt,
    author,
    publisher: ref(ORG_ID()),
    isPartOf: ref(WEBSITE_ID()),
    about: project?.slug ? ref(projectId(project.slug)) : undefined,
    contentLocation: text(post.location) ? place({ name: post.location! }) : undefined,
  })
}

/**
 * `Event` d’un article (D7/D16) : seulement si l’article est marqué « événement » avec une
 * date de début et un lieu physique (lieu ou ville). `superEvent` si le projet est une
 * `EventSeries`. Aucun résultat enrichi n’est promis.
 */
export function articleEvent(args: {
  post: Post
  url: string
  image: string
  /** `@id` des documents PDF de l’édition (`DigitalDocument`). */
  subjectOf?: string[]
}) {
  const { post } = args
  const venue = text(post.location)
  const city = text(post.eventCity)
  if (!post.isEvent || !day(post.eventStart) || (!venue && !city)) return null
  const project = projectOf(post)
  const address = compact({
    '@type': 'PostalAddress',
    addressLocality: city,
    addressCountry: text(post.eventCountry),
  })
  return compact({
    '@type': 'Event',
    '@id': `${args.url}#event`,
    name: post.title,
    description: text(post.excerpt),
    startDate: post.eventStart ?? undefined,
    endDate: post.eventEnd ?? undefined,
    eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
    location: compact({
      '@type': 'Place',
      name: venue ?? city,
      address: Object.keys(address).length > 1 ? address : undefined,
      publicAccess:
        typeof post.eventPublicAccess === 'boolean' ? post.eventPublicAccess : undefined,
    }),
    image: [args.image],
    url: args.url,
    organizer: ref(ORG_ID()),
    superEvent:
      project?.schemaType === 'EventSeries' && project.slug
        ? ref(projectId(project.slug))
        : undefined,
    subjectOf: (args.subjectOf ?? []).map(ref),
  })
}

/* -------------------------------------------------------------------------------------------- */
/* Documents PDF                                                                                 */
/* -------------------------------------------------------------------------------------------- */

/**
 * `DigitalDocument` d’un PDF publié (`@id` = URL publique, identique sur la page projet et sur
 * les articles). Relie le document au projet et à l’organisation ; aucun résultat enrichi n’est
 * attendu de ce balisage. Document « non indexable » : aucun nœud.
 */
export function digitalDocument(
  doc: DocumentView,
  project: { slug: string } | null,
): JsonLdNode | null {
  if (doc.searchVisibility === 'noindex') return null
  const id = documentUrl(doc.publicFilename)
  return compact({
    '@type': 'DigitalDocument',
    '@id': id,
    url: id,
    name: doc.title,
    description: text(doc.description),
    encodingFormat: 'application/pdf',
    inLanguage: localeMeta[doc.language].hreflang,
    datePublished: doc.dateISO ?? undefined,
    about: project?.slug ? ref(projectId(project.slug)) : undefined,
    publisher: ref(ORG_ID()),
  })
}

/** Nœuds `DigitalDocument` des documents indexables et leurs `@id` (pour `subjectOf`). */
export function documentNodes(
  docs: DocumentView[],
  project: { slug: string } | null,
): { nodes: JsonLdNode[]; ids: string[] } {
  const nodes = docs
    .map((doc) => digitalDocument(doc, project))
    .filter((node): node is JsonLdNode => node !== null)
  return { nodes, ids: nodes.map((node) => node['@id'] as string) }
}
