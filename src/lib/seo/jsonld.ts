import { absoluteUrl, toImage } from '@/lib/data/media'
import type { Locale } from '@/lib/i18n/config'
import type { Post, SiteSetting } from '@/payload-types'

type Json = Record<string, unknown>

const ORG_ID = () => `${absoluteUrl('/')}#organization`

/** Organization — cohérente avec le contenu visible (nom, contact, réseaux). */
export function organizationJsonLd(settings: SiteSetting): Json {
  const logo = toImage(settings.organizationLogo)
  const sameAs = settings.socialProfiles?.map((p) => p.url).filter(Boolean)
  const c = settings.contact
  return {
    '@context': 'https://schema.org',
    '@type': 'NGO',
    '@id': ORG_ID(),
    name: settings.organizationName,
    alternateName: 'AJM',
    url: absoluteUrl('/'),
    foundingDate: '2016',
    ...(logo ? { logo: absoluteUrl(logo.src) } : {}),
    ...(c?.email ? { email: c.email } : {}),
    ...(c?.phone ? { telephone: c.phone } : {}),
    ...(c?.officeAddress
      ? {
          address: {
            '@type': 'PostalAddress',
            streetAddress: c.officeAddress.split('\n')[0],
            addressLocality: 'Rabat',
            addressCountry: 'MA',
          },
        }
      : {}),
    ...(sameAs?.length ? { sameAs } : {}),
  }
}

export function breadcrumbJsonLd(items: Array<{ name: string; path: string }>): Json {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: absoluteUrl(item.path),
    })),
  }
}

export function articleJsonLd(args: {
  post: Post
  locale: Locale
  path: string
  settings: SiteSetting
  image: string
  description?: string | null
}): Json {
  const { post, locale, path, settings } = args
  const project = typeof post.project === 'object' && post.project ? post.project : null
  return {
    '@context': 'https://schema.org',
    '@type': 'NewsArticle',
    headline: post.title,
    ...(args.description ? { description: args.description } : {}),
    inLanguage: locale,
    mainEntityOfPage: absoluteUrl(path),
    url: absoluteUrl(path),
    image: [args.image],
    ...(post.publishedAt ? { datePublished: post.publishedAt } : {}),
    dateModified: post.updatedAt,
    ...(post.author
      ? { author: { '@type': 'Person', name: post.author } }
      : { author: { '@id': ORG_ID() } }),
    publisher: { '@id': ORG_ID(), '@type': 'NGO', name: settings.organizationName },
    ...(project ? { about: { '@type': 'Thing', name: project.name } } : {}),
    ...(post.location ? { contentLocation: { '@type': 'Place', name: post.location } } : {}),
  }
}

/**
 * Event — uniquement si la publication décrit réellement un événement structurable :
 * type « événement / conférence / exposition / spectacle », date de début et lieu renseignés.
 */
export function eventJsonLd(args: { post: Post; path: string; image: string }): Json | null {
  const { post } = args
  const eventTypes = new Set(['event', 'conference', 'exhibition', 'show'])
  if (!post.actionType || !eventTypes.has(post.actionType) || !post.eventStart || !post.location)
    return null
  return {
    '@context': 'https://schema.org',
    '@type': 'Event',
    name: post.title,
    startDate: post.eventStart,
    ...(post.eventEnd ? { endDate: post.eventEnd } : {}),
    eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
    location: { '@type': 'Place', name: post.location },
    image: [args.image],
    url: absoluteUrl(args.path),
    ...(post.excerpt ? { description: post.excerpt } : {}),
    organizer: { '@id': ORG_ID() },
  }
}
