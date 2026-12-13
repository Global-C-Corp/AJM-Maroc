import Link from 'next/link'

import { getDictionary, type Locale } from '@/lib/i18n'
import { homeAnchor, homePath, newsPath, projectsPath } from '@/lib/i18n/routes'
import { PROJECT_PAGES_LIVE } from '@/lib/projects/pages'
import type { SiteSetting } from '@/payload-types'

import { LanguageSelector } from './LanguageSelector'
import { Logo } from './Logo'
import { MobileMenu } from './MobileMenu'
import type { Alternates, CurrentSection, NavItem } from './types'

type Props = {
  locale: Locale
  alternates: Alternates
  /** Langues publiques (D5). */
  shownLocales: Locale[]
  settings: SiteSetting
  current?: CurrentSection
  /** Sections optionnelles de la landing réellement affichées (pas d’ancre vers une section absente). */
  sections: { partners: boolean }
}

/**
 * En-tête dans le bandeau bleu de marque (maquettes) : il se prolonge dans le hero de chaque page.
 * Non collant : seul le filtre des actualités reste visible au défilement.
 */
export function Header({ locale, alternates, shownLocales, settings, current, sections }: Props) {
  const t = getDictionary(locale)
  const items: NavItem[] = [
    { key: 'association', href: homeAnchor(locale, 'association'), label: t.nav.association },
    {
      key: 'projects',
      href: PROJECT_PAGES_LIVE ? projectsPath(locale) : homeAnchor(locale, 'projects'),
      label: t.nav.projects,
      current: current === 'projects',
    },
    { key: 'news', href: newsPath(locale), label: t.nav.news, current: current === 'news' },
    { key: 'partners', href: homeAnchor(locale, 'partners'), label: t.nav.partners },
    { key: 'contact', href: homeAnchor(locale, 'contact'), label: t.nav.contact },
  ].filter((item) => item.key !== 'partners' || sections.partners)

  return (
    <header className="on-brand bg-brand text-on-brand">
      <div className="relative z-10 page-container flex items-center justify-between gap-4 pt-[18px]">
        {/* Nom accessible = texte visible du logo, précédé de « Accueil » (WCAG 2.5.3). */}
        <Link href={homePath(locale)} className="rounded-md">
          <span className="visually-hidden">{t.nav.home} — </span>
          <Logo logo={settings.organizationLogo} organizationName={settings.organizationName} />
        </Link>

        <nav aria-label={t.nav.label} className="hidden lg:block">
          <ul className="flex items-center gap-0.5">
            {items.map((item) => (
              <li key={item.key}>
                <Link
                  href={item.href}
                  aria-current={item.current ? 'page' : undefined}
                  className="inline-flex min-h-11 items-center rounded-md px-3 text-[0.9375rem] font-medium transition-colors hover:bg-white/14 aria-[current=page]:shadow-[inset_0_-2px_0_var(--color-accent)]"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex items-center gap-2">
          <LanguageSelector
            locale={locale}
            alternates={alternates}
            shownLocales={shownLocales}
            labels={t.language}
          />
          <MobileMenu
            items={items}
            labels={{ open: t.nav.openMenu, menu: t.nav.menu, navLabel: t.nav.label }}
          />
        </div>
      </div>
    </header>
  )
}
