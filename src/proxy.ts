import { type NextRequest, NextResponse } from 'next/server'

import { defaultLocale, isLocale } from '@/lib/i18n/config'
import { toInternalPath } from '@/lib/i18n/routes'

/**
 * Routage des locales.
 *   /…           → FR (réécriture interne vers /fr/…)
 *   /fr/…        → redirection 308 vers /… (une seule URL canonique)
 *   /en/news/…   → réécriture interne vers /en/actualites/…
 *   /en/actualites/… → 404 (forme publique : /en/news/…)
 * L’admin Payload, l’API et les fichiers statiques sont exclus (matcher).
 */
export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl
  const segments = pathname.split('/')
  const first = segments[1] ?? ''

  if (first === defaultLocale) {
    const rest = pathname.slice(defaultLocale.length + 1) || '/'
    const url = request.nextUrl.clone()
    url.pathname = rest
    return NextResponse.redirect(url, 308)
  }

  // Slash final : une seule forme d’URL (sans slash).
  if (pathname.length > 1 && pathname.endsWith('/')) {
    const url = request.nextUrl.clone()
    url.pathname = pathname.replace(/\/+$/, '')
    return NextResponse.redirect(url, 308)
  }

  const locale = isLocale(first) ? first : defaultLocale
  const publicRest = isLocale(first) ? pathname.slice(first.length + 1) : pathname
  const internal = toInternalPath(locale, publicRest)
  const url = request.nextUrl.clone()
  url.pathname = internal === null ? `/${locale}/__introuvable` : `/${locale}${internal}`
  url.search = search
  return NextResponse.rewrite(url)
}

export const config = {
  matcher: [
    '/((?!api|admin|_next|_vercel|favicon\\.ico|sitemap\\.xml|robots\\.txt|og-default\\.png|.*\\.(?:png|jpe?g|gif|svg|webp|avif|ico|woff2?|css|js|map|mp4|webm)$).*)',
  ],
}
