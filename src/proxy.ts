import { type NextRequest, NextResponse } from 'next/server'

import { defaultLocale, isLocale, type Locale } from '@/lib/i18n/config'
import { isPublicLocale } from '@/lib/i18n/public'
import {
  NEWS_FILTER_INTERNAL_SEGMENT,
  NEWS_INTERNAL_SEGMENT,
  NEWS_PAGE_SEGMENT,
  newsPagePath,
  newsPath,
  newsSegment,
  toInternalPath,
} from '@/lib/i18n/routes'
import { goneHtml, matchLegacy } from '@/lib/seo/legacy-redirects'

const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/
const PAGE = /^[1-9]\d{0,3}$/

/** Dernier segment avec extension (`/llms.txt`) : fichier, jamais de barre finale. */
const isFile = (pathname: string) => /\.[a-z0-9]+$/i.test(pathname.split('/').pop() ?? '')

/**
 * Cibles construites avec `URL` (pas `request.nextUrl.clone()`) : `NextURL` normalise la barre
 * finale selon sa propre configuration et produirait une boucle de redirection.
 */
function sameOrigin(request: NextRequest, pathname: string, search: string) {
  // Chemin affecté via `pathname` (jamais résolu comme URL relative) : `//evil.com/x` ou
  // `/\evil.com` restent sur l’hôte du site, aucune redirection ouverte possible.
  const url = new URL(request.url)
  url.pathname = pathname
  url.search = search
  return url
}

function redirect(request: NextRequest, pathname: string, status: 301 | 308, search = '') {
  return NextResponse.redirect(sameOrigin(request, pathname, search), status)
}

function rewrite(request: NextRequest, pathname: string, keepSearch = true) {
  const search = keepSearch ? new URL(request.url).search : ''
  return NextResponse.rewrite(sameOrigin(request, pathname, search))
}

/** 404 localisée si la langue est publique, sinon en français (la langue n’existe pas). */
const notFound = (request: NextRequest, locale: Locale = defaultLocale) =>
  rewrite(request, `/${locale}/__introuvable`, false)

/**
 * Routage public.
 *   /fr/…                    → 308 vers /… (une seule URL canonique)
 *   /chemin                  → 308 vers /chemin/ (barre finale, D3) ; fichiers exclus
 *   /…/                      → FR, réécriture interne vers /fr/…
 *   /en/news/…, /en/projects/… → dossiers internes `actualites`, `projets`
 *   langue non publique      → 404 (D5)
 *   archive ?page=N          → 301 vers /…/page/N/ ; /…/page/1/ → 301 vers l’archive (D11)
 *   archive ?projet=<slug>   → réécriture vers la route interne `filtre/<slug>` (D12, noindex)
 *   anciens permaliens publics  → 301 vers l’URL finale, ou 410 (D-06 §7) — avant tout le reste,
 *                              pour qu’aucune redirection ne s’enchaîne (barre finale comprise)
 * L’admin Payload, l’API, les PDF publics (`/documents/`) et les fichiers statiques sont exclus
 * (matcher) : ni réécriture de langue, ni barre finale.
 */
export function proxy(request: NextRequest) {
  // `request.url` brut : `nextUrl` peut retirer la barre finale de `pathname`.
  const { pathname, search, searchParams } = new URL(request.url)

  const legacy = matchLegacy(pathname, searchParams)
  if (legacy?.status === 301) {
    return redirect(request, legacy.location, 301, legacy.keepSearch ? search : '')
  }
  if (legacy?.status === 410) {
    return new NextResponse(goneHtml(legacy.lang), {
      status: 410,
      headers: { 'Content-Type': 'text/html; charset=utf-8', 'X-Robots-Tag': 'noindex' },
    })
  }

  const segments = pathname.split('/').filter(Boolean)
  const first = segments[0] ?? ''

  if (first === defaultLocale) {
    const rest = segments.slice(1)
    const target = rest.length ? `/${rest.join('/')}${isFile(pathname) ? '' : '/'}` : '/'
    return redirect(request, target, 308, search)
  }

  if (pathname !== '/' && !pathname.endsWith('/') && !isFile(pathname)) {
    return redirect(request, `${pathname}/`, 308, search)
  }

  const locale: Locale = isLocale(first) ? first : defaultLocale
  if (!isPublicLocale(locale)) return notFound(request)

  const publicSegments = isLocale(first) ? segments.slice(1) : segments
  const isArchive = publicSegments.length === 1 && publicSegments[0] === newsSegment[locale]

  if (isArchive) {
    const page = searchParams.get('page')
    const projet = searchParams.get('projet')
    if (page !== null && projet === null) {
      return PAGE.test(page)
        ? redirect(request, newsPagePath(locale, Number(page)), 301)
        : redirect(request, newsPath(locale), 301)
    }
    if (projet !== null) {
      if (!SLUG.test(projet)) return notFound(request, locale)
      return rewrite(
        request,
        `/${locale}/${NEWS_INTERNAL_SEGMENT}/${NEWS_FILTER_INTERNAL_SEGMENT}/${projet}`,
        false,
      )
    }
  }

  // `/actualites/page/1/` n’existe pas : l’archive est la page 1.
  if (
    publicSegments.length === 3 &&
    publicSegments[0] === newsSegment[locale] &&
    publicSegments[1] === NEWS_PAGE_SEGMENT &&
    publicSegments[2] === '1'
  ) {
    return redirect(request, newsPath(locale), 301)
  }

  const internal = toInternalPath(locale, `/${publicSegments.join('/')}`)
  if (internal === null) return notFound(request, locale)
  return rewrite(request, `/${locale}${internal}`)
}

export const config = {
  matcher: [
    '/((?!api|admin|_next|_vercel|documents/|favicon\\.ico|sitemap\\.xml|robots\\.txt|og-default\\.png|.*\\.(?:png|jpe?g|gif|svg|webp|avif|ico|woff2?|css|js|map|mp4|webm)$).*)',
  ],
}
