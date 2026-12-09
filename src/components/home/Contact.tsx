import { AJMIcon } from '@/components/ui/Icon'
import { LtrLines } from '@/components/ui/LtrLines'
import { getDictionary, type Locale } from '@/lib/i18n'
import { homeSections } from '@/lib/i18n/routes'
import type { SiteSetting } from '@/payload-types'

import { ContactForm } from './ContactForm'

export function Contact({ settings, locale }: { settings: SiteSetting; locale: Locale }) {
  const t = getDictionary(locale)
  const c = settings.contact ?? {}
  const rows = [
    c.officeAddress
      ? {
          icon: 'office-building-1' as const,
          label: t.contact.office,
          value: (
            <address className="not-italic" lang="fr">
              <LtrLines text={c.officeAddress} />
            </address>
          ),
        }
      : null,
    // Siège social : affiché uniquement après validation de l’adresse (TODO(AJM)).
    c.headOfficeAddress && c.headOfficeConfirmed
      ? {
          icon: 'home-2' as const,
          label: t.contact.headOffice,
          value: (
            <address className="not-italic" lang="fr">
              <LtrLines text={c.headOfficeAddress} />
            </address>
          ),
        }
      : null,
    c.phone
      ? {
          icon: 'phone' as const,
          label: t.contact.phone,
          value: (
            <a
              href={`tel:${c.phone.replace(/[^\d+]/g, '')}`}
              dir="ltr"
              className="font-medium text-brand underline-offset-4 hover:underline"
            >
              {c.phone}
            </a>
          ),
        }
      : null,
    c.email
      ? {
          icon: 'mail-send-envelope' as const,
          label: t.contact.email,
          value: (
            <a
              href={`mailto:${c.email}`}
              dir="ltr"
              className="font-medium break-all text-brand underline-offset-4 hover:underline"
            >
              {c.email}
            </a>
          ),
        }
      : null,
  ].filter((row) => row !== null)

  return (
    <section id={homeSections.contact} aria-labelledby="contact-title" className="section-pad">
      <div className="page-container grid gap-10 lg:grid-cols-[1fr_1.4fr] lg:gap-16">
        <div>
          <h2 id="contact-title" className="text-h2 text-deep">
            {t.contact.heading}
          </h2>
          <span aria-hidden="true" className="mt-4 block h-1 w-16 rounded-full bg-accent" />
          {rows.length ? (
            <dl className="mt-8 flex flex-col gap-6">
              {rows.map((row) => (
                <div key={row.label} className="flex items-start gap-4">
                  <span className="inline-flex size-12 shrink-0 items-center justify-center rounded-md bg-bg-subtle">
                    <AJMIcon name={row.icon} size={26} />
                  </span>
                  <div>
                    <dt className="text-label font-semibold text-fg-muted">{row.label}</dt>
                    <dd className="mt-1 text-body">{row.value}</dd>
                  </div>
                </div>
              ))}
            </dl>
          ) : null}
        </div>
        <div className="rounded-lg border border-border bg-surface p-6 shadow-card sm:p-8">
          <h3 className="mb-6 text-h3 text-deep">{t.contact.formHeading}</h3>
          <ContactForm locale={locale} labels={t.contact} email={c.email ?? ''} />
        </div>
      </div>
    </section>
  )
}
