import { AJMIcon, type IconName } from '@/components/ui/Icon'
import { AddressLines, LtrLines } from '@/components/ui/LtrLines'
import { getContactDelivery } from '@/lib/contact/delivery'
import { getDictionary, type Locale } from '@/lib/i18n'
import { homeSections } from '@/lib/i18n/routes'
import type { SiteSetting } from '@/payload-types'

import { ContactForm } from './ContactForm'

/** Contact (bandeau bleu) : coordonnées des Réglages du site + formulaire sur carte blanche. */
export function Contact({
  settings,
  locale,
  projectNames,
}: {
  settings: SiteSetting
  locale: Locale
  /** Slug → nom des projets (pré-remplissage depuis une page projet, D15). */
  projectNames?: Record<string, string>
}) {
  const t = getDictionary(locale)
  const c = settings.contact ?? {}
  const formAvailable = Boolean(getContactDelivery())
  const link = 'underline-offset-[3px] hover:underline'
  const rows: Array<{ icon: IconName; label: string; value: React.ReactNode } | null> = [
    c.officeAddress
      ? {
          icon: 'location-pin-3',
          label: t.contact.office,
          value: (
            <address className="not-italic">
              <AddressLines text={c.officeAddress} locale={locale} />
            </address>
          ),
        }
      : null,
    c.phone
      ? {
          icon: 'phone',
          label: t.contact.phone,
          value: (
            <a
              href={`tel:${c.phone.replace(/[^\d+]/g, '')}`}
              dir="ltr"
              className={`whitespace-nowrap ${link}`}
            >
              {c.phone}
            </a>
          ),
        }
      : null,
    c.email
      ? {
          icon: 'mail-send-envelope',
          label: t.contact.email,
          value: (
            <a href={`mailto:${c.email}`} dir="ltr" className={link}>
              {c.email}
            </a>
          ),
        }
      : null,
    // Siège social : affiché uniquement après validation de l’adresse (TODO(AJM)).
    c.headOfficeAddress && c.headOfficeConfirmed
      ? {
          icon: 'office-building-1',
          label: t.contact.headOffice,
          value: (
            <address className="not-italic" lang="fr">
              <LtrLines text={c.headOfficeAddress} />
            </address>
          ),
        }
      : null,
  ]
  const visible = rows.filter((row) => row !== null)

  return (
    <section
      id={homeSections.contact}
      aria-labelledby="contact-title"
      data-contact-mode="form"
      className="on-brand bg-brand section-pad text-on-brand"
    >
      <div className="page-container grid grid-cols-1 items-start gap-[clamp(32px,6vw,96px)] min-[861px]:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
        <div>
          <h2 id="contact-title" className="text-section">
            {t.contact.heading}
          </h2>
          <p className="mt-4 max-w-[46ch] text-on-brand-muted">{t.contact.intro}</p>
          {visible.length ? (
            <dl className="icons-on-brand mt-7">
              {visible.map((row) => (
                <div
                  key={row.label}
                  className="grid grid-cols-[28px_minmax(0,1fr)] gap-x-3 gap-y-1 border-t border-white/28 py-3.5"
                >
                  <AJMIcon name={row.icon} size={28} className="row-span-2" />
                  <dt className="col-start-2 text-label font-normal text-on-brand-muted">
                    {row.label}
                  </dt>
                  <dd className="col-start-2 font-medium [overflow-wrap:anywhere]">{row.value}</dd>
                </div>
              ))}
            </dl>
          ) : null}
        </div>
        <div className="on-surface min-w-0 rounded-lg bg-surface p-[clamp(20px,3vw,32px)] text-fg">
          <h3 className="visually-hidden">{t.contact.formHeading}</h3>
          {!formAvailable ? (
            <p className="mb-4 text-body-s text-fg-muted">{t.contact.deliveryPending}</p>
          ) : null}
          <ContactForm
            locale={locale}
            labels={t.contact}
            email={c.email ?? ''}
            projectNames={projectNames}
            messagePrefix={t.projectPage.messagePrefix}
          />
        </div>
      </div>
    </section>
  )
}
