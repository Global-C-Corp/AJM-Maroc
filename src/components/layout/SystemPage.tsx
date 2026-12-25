'use client'

import Link from 'next/link'
import { useParams } from 'next/navigation'
import type { ReactNode } from 'react'

import { BrandMark } from '@/components/brand/BrandMark'
import { isLocale, type Locale } from '@/lib/i18n/config'
import { homePath } from '@/lib/i18n/routes'
import { systemLabels } from '@/lib/i18n/system'

/** Locale de la route courante (les pages 404 / erreur ne reçoivent pas de paramètres). */
export function useRouteLocale(): Locale {
  const params = useParams<{ locale?: string }>()
  return params?.locale && isLocale(params.locale) ? params.locale : 'fr'
}

/**
 * Gabarit léger des pages système (404, erreur). Volontairement minimal : Next.js joint
 * `not-found` à chaque route du segment, il ne doit donc ni charger de données ni rendre
 * l’en-tête complet (ce qui rendrait les pages dynamiques).
 */
export function SystemPage({ children }: { children: (locale: Locale) => ReactNode }) {
  const locale = useRouteLocale()
  return (
    <>
      <header className="on-brand bg-brand text-on-brand">
        <div className="page-container flex min-h-[5.5rem] items-center">
          <Link
            href={homePath(locale)}
            aria-label={systemLabels[locale].homeLabel}
            className="flex items-center gap-3 rounded-md text-white"
          >
            <BrandMark />
            <b
              lang="fr"
              dir="ltr"
              className="font-heading text-[1.875rem] leading-none font-semibold"
            >
              AJM
            </b>
          </Link>
        </div>
      </header>
      <main id="contenu" tabIndex={-1} className="flex-1 section-pad focus:outline-none">
        <div className="page-container flex max-w-2xl flex-col items-center gap-5 text-center">
          {children(locale)}
        </div>
      </main>
    </>
  )
}
