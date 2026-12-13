import Link from 'next/link'

import { ConsentSettingsButton } from '@/components/consent/ConsentSettingsButton'
import { LtrLines } from '@/components/ui/LtrLines'
import { format, getDictionary, localeMeta, type Locale } from '@/lib/i18n'
import { homeAnchor, homePath, newsPath, projectsPath } from '@/lib/i18n/routes'
import { PROJECT_PAGES_LIVE } from '@/lib/projects/pages'
import type { SiteSetting } from '@/payload-types'

import { Logo } from './Logo'
import type { Alternates } from './types'

type Props = {
  locale: Locale
  alternates: Alternates
  /** Langues publiques (D5). */
  shownLocales: Locale[]
  settings: SiteSetting
  sections: { partners: boolean }
}

const heading = 'mb-2 font-body text-[0.9375rem] font-semibold tracking-normal'
const link = 'inline-flex min-h-9 items-center underline-offset-4 hover:underline'

/** Pied de page marine en quatre colonnes (maquettes) : marque, navigation, coordonnées, langues. */
export function Footer({ locale, alternates, shownLocales, settings, sections }: Props) {
  const t = getDictionary(locale)
  const contact = settings.contact ?? {}
  const year = new Date().getFullYear()

  const nav = [
    { href: homeAnchor(locale, 'association'), label: t.nav.association },
    {
      href: PROJECT_PAGES_LIVE ? projectsPath(locale) : homeAnchor(locale, 'projects'),
      label: t.nav.projects,
    },
    { href: newsPath(locale), label: t.nav.news },
    { href: homeAnchor(locale, 'partners'), label: t.nav.partners },
    { href: homeAnchor(locale, 'contact'), label: t.nav.contact },
  ].filter((item) => sections.partners || !item.href.endsWith('#partenaires'))

  const hasContact = Boolean(contact.officeAddress || contact.phone || contact.email)

  return (
    <footer className="on-brand bg-deep text-white">
      <div className="page-container pt-14 pb-8">
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-[1.3fr_0.8fr_1fr_0.8fr]">
          <div>
            <Link
              href={homePath(locale)}
              aria-label={t.common.homeLabel}
              className="inline-flex rounded-md"
            >
              <Logo
                logo={settings.organizationLogo}
                organizationName={settings.organizationName}
                showName={false}
              />
            </Link>
            <p className="mt-3.5 max-w-[38ch] text-body-s text-blue-ribbon-200">
              {t.footer.tagline}
            </p>
          </div>

          <nav aria-labelledby="footer-nav">
            <h2 id="footer-nav" className={heading}>
              {t.footer.navHeading}
            </h2>
            <ul className="grid gap-0.5">
              {nav.map((item) => (
                <li key={item.href}>
                  <Link href={item.href} className={link}>
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          {hasContact ? (
            <div>
              <h2 className={heading}>{t.footer.addressHeading}</h2>
              <address className="mt-3.5 flex max-w-[38ch] flex-col gap-1 text-body-s text-blue-ribbon-200 not-italic">
                {contact.officeAddress ? (
                  <span lang="fr">
                    <LtrLines text={contact.officeAddress} />
                  </span>
                ) : null}
                {contact.phone ? (
                  <a
                    href={`tel:${contact.phone.replace(/[^\d+]/g, '')}`}
                    dir="ltr"
                    className="w-fit whitespace-nowrap underline-offset-4 hover:text-white hover:underline"
                  >
                    {contact.phone}
                  </a>
                ) : null}
                {contact.email ? (
                  <a
                    href={`mailto:${contact.email}`}
                    dir="ltr"
                    className="w-fit break-all underline-offset-4 hover:text-white hover:underline"
                  >
                    {contact.email}
                  </a>
                ) : null}
              </address>
            </div>
          ) : null}

          <div>
            <h2 className={heading}>{t.footer.languagesHeading}</h2>
            <ul className="text-body-s">
              {shownLocales.map((code) => {
                const meta = localeMeta[code]
                const name = (
                  <span lang={code} dir={meta.dir}>
                    {meta.nativeName}
                  </span>
                )
                const href = alternates[code]
                return (
                  <li key={code} className="py-1">
                    {code === locale ? (
                      <b aria-current="true" className="font-semibold text-white">
                        {name}
                        <span className="visually-hidden"> ({t.language.current})</span>
                      </b>
                    ) : href ? (
                      <a
                        href={href}
                        hrefLang={meta.hreflang}
                        className="text-blue-ribbon-200 underline-offset-4 hover:text-white hover:underline"
                      >
                        {name}
                      </a>
                    ) : (
                      <span className="text-blue-ribbon-200">
                        {name} : {t.language.statusUnavailable}
                      </span>
                    )}
                  </li>
                )
              })}
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-white/18 pt-5 text-label text-blue-ribbon-200">
          <span lang="fr">{format(t.footer.rights, { year })}</span>
          {/* TODO(AJM): « Mentions légales » et « Politique de confidentialité » quand les textes seront fournis. */}
          <ConsentSettingsButton label={t.footer.manageCookies} />
          <a
            href="https://www.streamlinehq.com/icons/flex"
            target="_blank"
            rel="noopener noreferrer"
            className="underline-offset-4 hover:text-white hover:underline sm:ms-auto"
          >
            {t.footer.iconsCredit}
            <span className="visually-hidden"> {t.common.externalLink}</span>
          </a>
        </div>
      </div>
    </footer>
  )
}
