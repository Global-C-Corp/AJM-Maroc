import type { ReactNode } from 'react'

import { getPartners, getSiteSettings } from '@/lib/data/queries'
import type { Locale } from '@/lib/i18n'
import { publicLocales } from '@/lib/i18n/public'

import { ZelligeDefs } from '@/components/brand/ZelligeDefs'

import { Footer } from './Footer'
import { Header } from './Header'
import type { Alternates, CurrentSection } from './types'

/** En-tête + contenu principal (cible du lien d’évitement) + pied de page. */
export async function SiteShell({
  locale,
  alternates,
  current,
  children,
}: {
  locale: Locale
  alternates: Alternates
  current?: CurrentSection
  children: ReactNode
}) {
  const [settings, partners] = await Promise.all([getSiteSettings(locale), getPartners(locale)])
  const sections = { partners: partners.length > 0 }
  // Langues ouvertes au public (D5) : les autres n’apparaissent nulle part.
  const shownLocales = publicLocales()
  return (
    <>
      <ZelligeDefs />
      <Header
        locale={locale}
        alternates={alternates}
        shownLocales={shownLocales}
        settings={settings}
        current={current}
        sections={sections}
      />
      <main id="contenu" tabIndex={-1} className="flex-1 focus:outline-none">
        {children}
      </main>
      <Footer
        locale={locale}
        alternates={alternates}
        shownLocales={shownLocales}
        settings={settings}
        sections={sections}
      />
    </>
  )
}
