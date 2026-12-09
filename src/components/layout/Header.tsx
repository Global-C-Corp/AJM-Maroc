import Link from 'next/link'

import { getDictionary, type Locale } from '@/lib/i18n'
import { homeAnchor, homePath, newsPath } from '@/lib/i18n/routes'
import type { SiteSetting } from '@/payload-types'

import { LanguageSelector } from './LanguageSelector'
import { Logo } from './Logo'
import { MobileMenu } from './MobileMenu'
import type { Alternates, NavItem } from './types'

type Props = {
  locale: Locale
  alternates: Alternates
  settings: SiteSetting
  current?: 'news'
  /** Sections optionnelles de la landing réellement affichées (pas d’ancre vers une section absente). */
  sections: { partners: boolean }
}

export function Header({ locale, alternates, settings, current, sections }: Props) {
  const t = getDictionary(locale)
  const items: NavItem[] = [
    { key: 'association', href: homeAnchor(locale, 'association'), label: t.nav.association },
    { key: 'projects', href: homeAnchor(locale, 'projects'), label: t.nav.projects },
    { key: 'news', href: newsPath(locale), label: t.nav.news, current: current === 'news' },
    { key: 'partners', href: homeAnchor(locale, 'partners'), label: t.nav.partners },
    { key: 'contact', href: homeAnchor(locale, 'contact'), label: t.nav.contact },
  ].filter((item) => item.key !== 'partners' || sections.partners)

  return (
    <header className="sticky top-0 z-30 border-b border-border bg-surface/95 backdrop-blur supports-[backdrop-filter]:bg-surface/85">
      <div className="page-container flex min-h-[4.5rem] items-center justify-between gap-4">
        <Link href={homePath(locale)} className="rounded-md" aria-label={t.common.homeLabel}>
          <Logo logo={settings.organizationLogo} organizationName={settings.organizationName} />
        </Link>

        <nav aria-label={t.nav.label} className="hidden lg:block">
          <ul className="flex items-center gap-1">
            {items.map((item) => (
              <li key={item.key}>
                <Link
                  href={item.href}
                  aria-current={item.current ? 'page' : undefined}
                  className="relative inline-flex min-h-11 items-center rounded-md px-3 text-label font-semibold text-fg transition-colors hover:bg-bg-subtle hover:text-brand-strong aria-[current=page]:text-brand-strong aria-[current=page]:after:absolute aria-[current=page]:after:inset-x-3 aria-[current=page]:after:-bottom-[0.9rem] aria-[current=page]:after:h-[3px] aria-[current=page]:after:rounded-full aria-[current=page]:after:bg-brand"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex items-center gap-1">
          <LanguageSelector locale={locale} alternates={alternates} labels={t.language} />
          <MobileMenu
            items={items}
            labels={{
              open: t.nav.openMenu,
              close: t.nav.closeMenu,
              menu: t.nav.menu,
              navLabel: t.nav.label,
            }}
          />
        </div>
      </div>
    </header>
  )
}
