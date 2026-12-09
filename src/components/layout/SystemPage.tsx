'use client'

import Link from 'next/link'
import { useParams } from 'next/navigation'
import type { ReactNode } from 'react'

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
      <header className="border-b border-border bg-surface">
        <div className="page-container flex min-h-[4.5rem] items-center">
          <Link
            href={homePath(locale)}
            aria-label={systemLabels[locale].homeLabel}
            className="rounded-md font-heading text-h3 font-bold tracking-wide text-brand"
          >
            AJM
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
