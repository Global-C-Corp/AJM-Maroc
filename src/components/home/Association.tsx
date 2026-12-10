import { AJMIcon } from '@/components/ui/Icon'
import {
  associationAxes,
  associationHeading,
  fallbackAttrs,
  foundingYear,
  institutionalParagraphs,
  institutionalText,
  pickLocalized,
} from '@/content/institutional'
import { getDictionary, type Locale } from '@/lib/i18n'
import { homeSections } from '@/lib/i18n/routes'

/** « L’association » : texte institutionnel exact (09_CONTENT.md), année de création, axes. */
export function Association({ locale }: { locale: Locale }) {
  const t = getDictionary(locale)
  const heading = pickLocalized(associationHeading, locale)
  const text = pickLocalized(institutionalText, locale)
  return (
    <section
      id={homeSections.association}
      aria-labelledby="association-title"
      className="section-pad"
    >
      <div className="page-container grid gap-[clamp(32px,6vw,96px)] md:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
        <div>
          <h2 id="association-title" className="text-section" {...fallbackAttrs(heading, locale)}>
            {heading.text}
          </h2>
          <div {...fallbackAttrs(text, locale)}>
            {institutionalParagraphs(text.text).map((paragraph) => (
              <p key={paragraph.slice(0, 24)} className="mt-[18px] max-w-[62ch]">
                {paragraph}
              </p>
            ))}
          </div>
          <p className="mt-8 flex items-baseline gap-3.5 border-t border-border pt-[22px]">
            <b className="font-heading text-[3.5rem] leading-none font-bold text-brand-strong">
              {foundingYear}
            </b>
            <span className="text-fg-muted">{t.association.foundedLabel}</span>
          </p>
        </div>
        <ul aria-label={t.association.axesHeading}>
          {associationAxes.map((axis) => {
            const title = pickLocalized(axis.title, locale)
            const body = pickLocalized(axis.text, locale)
            return (
              <li
                key={axis.icon}
                className="grid grid-cols-[48px_minmax(0,1fr)] items-center gap-4 border-t border-border py-4 last:border-b"
              >
                <AJMIcon name={axis.icon} size={44} />
                <div {...fallbackAttrs(title, locale)}>
                  <h3 className="font-body text-body-l font-semibold tracking-normal">
                    {title.text}
                  </h3>
                  <p className="text-base text-fg-muted">{body.text}</p>
                </div>
              </li>
            )
          })}
        </ul>
      </div>
    </section>
  )
}
