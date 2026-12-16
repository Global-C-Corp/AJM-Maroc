import { AJMIcon, type IconName } from '@/components/ui/Icon'
import { LtrLines } from '@/components/ui/LtrLines'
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
  const hasEmailFallback = !formAvailable && Boolean(c.email)
  const link = 'underline-offset-[3px] hover:underline'
  const rows: Array<{ icon: IconName; label: string; value: React.ReactNode } | null> = [
    c.officeAddress
      ? {
          icon: 'location-pin-3',
          label: t.contact.office,
          value: (
            <address className="not-italic" lang="fr">
              <LtrLines text={c.officeAddress} />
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
      data-contact-mode={formAvailable ? 'form' : 'direct'}
      className="on-brand bg-brand section-pad text-on-brand"
    >
      <div
        className={`page-container grid grid-cols-1 items-start gap-[clamp(32px,6vw,96px)] ${formAvailable || hasEmailFallback ? 'min-[861px]:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]' : ''}`}
      >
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
        {formAvailable ? (
          <div className="on-surface min-w-0 rounded-lg bg-surface p-[clamp(20px,3vw,32px)] text-fg">
            <h3 className="visually-hidden">{t.contact.formHeading}</h3>
            <ContactForm
              locale={locale}
              labels={t.contact}
              email={c.email ?? ''}
              projectNames={projectNames}
              messagePrefix={t.projectPage.messagePrefix}
            />
          </div>
        ) : hasEmailFallback ? (
          <div className="on-surface min-w-0 rounded-lg bg-surface p-[clamp(20px,3vw,32px)] text-fg">
            <h3 className="font-heading text-body-l font-bold">{t.contact.formHeading}</h3>
            <a
              href={`mailto:${c.email}`}
              dir="ltr"
              className="mt-4 inline-block max-w-full font-semibold [overflow-wrap:anywhere] text-brand-strong underline underline-offset-4"
            >
              {c.email}
            </a>
          </div>
        ) : null}
      </div>
    </section>
  )
}
