import Link from 'next/link'

import { ConsentSettingsButton } from '@/components/consent/ConsentSettingsButton'
import { LtrLines } from '@/components/ui/LtrLines'
import { AJMIcon } from '@/components/ui/Icon'
import { format, getDictionary, type Locale } from '@/lib/i18n'
import { homeAnchor, newsPath } from '@/lib/i18n/routes'
import { networkName } from '@/lib/social'
import type { SiteSetting } from '@/payload-types'

import { Logo } from './Logo'

type Props = { locale: Locale; settings: SiteSetting; sections: { partners: boolean } }

export function Footer({ locale, settings, sections }: Props) {
  const t = getDictionary(locale)
  const contact = settings.contact ?? {}
  const year = new Date().getFullYear()

  const nav = [
    { href: homeAnchor(locale, 'association'), label: t.nav.association },
    { href: homeAnchor(locale, 'projects'), label: t.nav.projects },
    { href: newsPath(locale), label: t.nav.news },
    { href: homeAnchor(locale, 'partners'), label: t.nav.partners },
    { href: homeAnchor(locale, 'contact'), label: t.nav.contact },
  ].filter((item) => sections.partners || !item.href.endsWith('#partenaires'))

  return (
    <footer className="on-brand bg-deep text-on-brand">
      <div className="page-container grid gap-10 py-14 md:grid-cols-[1.4fr_1fr_1fr]">
        <div className="flex flex-col gap-4">
          <span className="[&_.text-deep]:text-on-brand">
            <Logo logo={settings.organizationLogo} organizationName={settings.organizationName} />
          </span>
          {contact.officeAddress ? (
            <address className="text-body-s text-on-brand-muted not-italic" lang="fr">
              <LtrLines text={contact.officeAddress} />
            </address>
          ) : null}
        </div>

        <nav aria-label={t.footer.navHeading}>
          <h2 className="mb-3 font-heading text-body-l font-semibold">{t.footer.navHeading}</h2>
          <ul className="flex flex-col gap-2 text-body-s">
            {nav.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className="text-on-brand-muted underline-offset-4 hover:text-on-brand hover:underline"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div>
          <h2 className="mb-3 font-heading text-body-l font-semibold">{t.footer.contactHeading}</h2>
          <ul className="flex flex-col gap-2 text-body-s text-on-brand-muted">
            {contact.phone ? (
              <li className="flex items-center gap-2">
                <AJMIcon name="phone" size={18} />
                <a
                  href={`tel:${contact.phone.replace(/[^\d+]/g, '')}`}
                  dir="ltr"
                  className="hover:text-on-brand hover:underline"
                >
                  {contact.phone}
                </a>
              </li>
            ) : null}
            {contact.email ? (
              <li className="flex items-center gap-2">
                <AJMIcon name="mail-send-envelope" size={18} />
                <a
                  href={`mailto:${contact.email}`}
                  dir="ltr"
                  className="break-all hover:text-on-brand hover:underline"
                >
                  {contact.email}
                </a>
              </li>
            ) : null}
          </ul>
          {settings.socialProfiles?.length ? (
            <ul className="mt-4 flex flex-wrap gap-2">
              {settings.socialProfiles.map((profile) => (
                <li key={profile.id ?? profile.url}>
                  <a
                    href={profile.url}
                    target="_blank"
                    rel="noopener noreferrer me"
                    className="inline-flex min-h-10 items-center rounded-md border border-white/25 px-3 text-label hover:bg-white/10"
                  >
                    {format(t.social.follow, { network: networkName(profile.network) })}
                  </a>
                </li>
              ))}
            </ul>
          ) : null}
        </div>
      </div>

      <div className="border-t border-white/15">
        <div className="page-container flex flex-col gap-3 py-5 text-label text-on-brand-muted md:flex-row md:items-center md:justify-between">
          <p lang="fr">{format(t.footer.rights, { year })}</p>
          <ul className="flex flex-wrap items-center gap-x-5 gap-y-2">
            {/* TODO(AJM): liens « Mentions légales » et « Politique de confidentialité » quand les textes seront fournis. */}
            <li>
              <ConsentSettingsButton label={t.footer.manageCookies} />
            </li>
            <li>
              <a
                href="https://www.streamlinehq.com/icons/flex"
                target="_blank"
                rel="noopener noreferrer"
                className="underline-offset-4 hover:text-on-brand hover:underline"
              >
                {t.footer.iconsCredit}
              </a>
            </li>
          </ul>
        </div>
      </div>
    </footer>
  )
}
