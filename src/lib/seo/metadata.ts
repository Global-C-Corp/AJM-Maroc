import type { Metadata } from 'next'

import { absoluteUrl, toImage } from '@/lib/data/media'
import { localeMeta, type Locale } from '@/lib/i18n/config'

export const DEFAULT_OG_IMAGE = '/og-default.png'

export type LocalizedPaths = Partial<Record<Locale, string>>

/** Canonical + hreflang (uniquement pour les locales réellement disponibles). */
export function buildAlternates(locale: Locale, paths: LocalizedPaths): Metadata['alternates'] {
  const languages: Record<string, string> = {}
  for (const [code, path] of Object.entries(paths) as Array<[Locale, string]>) {
    languages[localeMeta[code].hreflang] = absoluteUrl(path)
  }
  if (paths.fr) languages['x-default'] = absoluteUrl(paths.fr)
  return {
    canonical: absoluteUrl(paths[locale] ?? '/'),
    // Hreflang seulement s’il existe réellement plusieurs versions linguistiques.
    languages: Object.keys(paths).length > 1 ? languages : undefined,
  }
}

/** Image OG absolue : média (taille og si disponible) → image par défaut. */
export function ogImageFrom(...candidates: unknown[]): {
  url: string
  width: number
  height: number
  alt: string
} {
  for (const candidate of candidates) {
    const image = toImage(candidate, 'og')
    if (image && !image.isVideo) {
      return {
        url: absoluteUrl(image.src),
        width: image.width,
        height: image.height,
        alt: image.alt,
      }
    }
  }
  return {
    url: absoluteUrl(DEFAULT_OG_IMAGE),
    width: 1200,
    height: 630,
    alt: 'Les Amis du Judaïsme Marocain — AJM',
  }
}

type BuildArgs = {
  locale: Locale
  title: string
  description?: string | null
  paths: LocalizedPaths
  ogTitle?: string | null
  ogDescription?: string | null
  image: ReturnType<typeof ogImageFrom>
  type?: 'website' | 'article'
  noIndex?: boolean
  publishedTime?: string | null
  modifiedTime?: string | null
  siteName: string
}

export function buildMetadata(args: BuildArgs): Metadata {
  const alternateLocales = (Object.keys(args.paths) as Locale[])
    .filter((code) => code !== args.locale)
    .map((code) => localeMeta[code].ogLocale)
  const description = args.description ?? undefined
  return {
    title: args.title,
    description,
    alternates: buildAlternates(args.locale, args.paths),
    robots: args.noIndex ? { index: false, follow: true } : { index: true, follow: true },
    openGraph: {
      type: args.type ?? 'website',
      title: args.ogTitle ?? args.title,
      description: args.ogDescription ?? description,
      url: absoluteUrl(args.paths[args.locale] ?? '/'),
      siteName: args.siteName,
      locale: localeMeta[args.locale].ogLocale,
      alternateLocale: alternateLocales.length ? alternateLocales : undefined,
      images: [args.image],
      ...(args.type === 'article'
        ? {
            publishedTime: args.publishedTime ?? undefined,
            modifiedTime: args.modifiedTime ?? undefined,
          }
        : {}),
    },
    twitter: {
      card: 'summary_large_image',
      title: args.ogTitle ?? args.title,
      description: args.ogDescription ?? description,
      images: [args.image.url],
    },
  }
}
