import { AJMIcon } from '@/components/ui/Icon'
import { associationAxes, institutionalText, pickLocalized } from '@/content/institutional'
import { getDictionary, type Locale } from '@/lib/i18n'
import { homeSections } from '@/lib/i18n/routes'

export function Association({ locale }: { locale: Locale }) {
  const t = getDictionary(locale)
  const text = pickLocalized(institutionalText, locale)
  return (
    <section
      id={homeSections.association}
      aria-labelledby="association-title"
      className="section-pad"
    >
      <div className="page-container grid gap-12 lg:grid-cols-[1.25fr_1fr] lg:gap-16">
        <div>
          <h2 id="association-title" className="text-h2 text-deep">
            {t.association.heading}
          </h2>
          <span aria-hidden="true" className="mt-4 block h-1 w-16 rounded-full bg-accent" />
          <p
            className="mt-6 text-body-l text-fg"
            lang={text.lang !== locale ? text.lang : undefined}
            dir={text.lang !== locale ? 'ltr' : undefined}
          >
            {text.text}
          </p>
        </div>
        <div className="rounded-lg bg-bg-subtle p-6 sm:p-8">
          <h3 className="text-h3 text-deep">{t.association.axesHeading}</h3>
          <ul className="mt-6 flex flex-col gap-5">
            {associationAxes.map((axis) => {
              const label = pickLocalized(axis.label, locale)
              return (
                <li key={axis.icon} className="flex items-start gap-4">
                  <span className="inline-flex size-12 shrink-0 items-center justify-center rounded-md bg-surface shadow-card">
                    <AJMIcon name={axis.icon} size={28} />
                  </span>
                  <span
                    className="pt-2.5 font-medium text-fg"
                    lang={label.lang !== locale ? label.lang : undefined}
                    dir={label.lang !== locale ? 'ltr' : undefined}
                  >
                    {label.text}
                  </span>
                </li>
              )
            })}
          </ul>
        </div>
      </div>
    </section>
  )
}
