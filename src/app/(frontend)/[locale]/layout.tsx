import type { Metadata, Viewport } from 'next'
import {
  IBM_Plex_Sans,
  IBM_Plex_Sans_Arabic,
  IBM_Plex_Sans_Hebrew,
  Zilla_Slab,
} from 'next/font/google'
import { notFound } from 'next/navigation'
import type { ReactNode } from 'react'

import { CookieConsent } from '@/components/consent/CookieConsent'
import { SkipLink } from '@/components/layout/SkipLink'
import { Providers } from '@/components/layout/Providers'
import { consentBootstrapScript, type ConsentMode } from '@/lib/consent'
import { getSiteSettings } from '@/lib/data/queries'
import { getDictionary, getDirection, isLocale } from '@/lib/i18n'

import '../globals.css'

const zillaSlab = Zilla_Slab({
  subsets: ['latin', 'latin-ext'],
  weight: ['600', '700'],
  display: 'swap',
  variable: '--font-zilla-slab',
})
const plexSans = IBM_Plex_Sans({
  subsets: ['latin', 'latin-ext'],
  weight: ['400', '500', '600'],
  display: 'swap',
  variable: '--font-ibm-plex-sans',
})
// TODO(AJM): typographies AR/HE définitives. Non préchargées : téléchargées seulement si utilisées.
const plexArabic = IBM_Plex_Sans_Arabic({
  subsets: ['arabic'],
  weight: ['400', '500', '600', '700'],
  display: 'swap',
  preload: false,
  variable: '--font-plex-arabic',
})
const plexHebrew = IBM_Plex_Sans_Hebrew({
  subsets: ['hebrew'],
  weight: ['400', '500', '600', '700'],
  display: 'swap',
  preload: false,
  variable: '--font-plex-hebrew',
})

/**
 * Rendu statique à la demande (ISR) : aucune page n’est générée au build (pas d’accès base
 * au build) ; chaque page est rendue à la première visite puis mise en cache, et invalidée
 * par les hooks Payload (revalidateTag).
 */
export function generateStaticParams() {
  return []
}

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'),
  applicationName: 'AJM — Les Amis du Judaïsme Marocain',
  formatDetection: { telephone: false },
}

export const viewport: Viewport = {
  themeColor: '#145dff',
  colorScheme: 'light',
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: ReactNode
  params: Promise<{ locale: string }>
}) {
  const { locale } = await params
  if (!isLocale(locale)) notFound()
  const t = getDictionary(locale)
  const dir = getDirection(locale)
  const settings = await getSiteSettings(locale)
  const gtmId = settings.gtmId || process.env.NEXT_PUBLIC_GTM_ID || null
  const consentMode: ConsentMode = settings.consentMode === 'advanced' ? 'advanced' : 'basic'

  return (
    <html
      lang={locale}
      dir={dir}
      className={`${zillaSlab.variable} ${plexSans.variable} ${plexArabic.variable} ${plexHebrew.variable}`}
    >
      <head>
        {gtmId ? <script dangerouslySetInnerHTML={{ __html: consentBootstrapScript() }} /> : null}
      </head>
      <body className="flex min-h-dvh flex-col">
        <Providers dir={dir}>
          <SkipLink label={t.common.skipToContent} />
          {children}
          <CookieConsent
            labels={t.consent}
            closeLabel={t.media.close}
            gtmId={gtmId}
            mode={consentMode}
          />
        </Providers>
      </body>
    </html>
  )
}
