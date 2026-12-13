import Link from 'next/link'

import { getDictionary, localeMeta, type Locale } from '@/lib/i18n'

/**
 * Encadré « Langues » (maquettes) : langue courante, langues relues (liens), traductions en
 * relecture, puis « pas encore ». Seules les langues publiques (D5) sont listées.
 */
export function LanguageAvailability({
  locale,
  shownLocales,
  available,
  inReview = [],
  hrefFor,
  className,
}: {
  locale: Locale
  shownLocales: Locale[]
  available: Locale[]
  inReview?: Locale[]
  hrefFor: (code: Locale) => string
  className?: string
}) {
  const t = getDictionary(locale)
  return (
    <section aria-labelledby="languages-title" className={className}>
      <h2 id="languages-title" className="mb-3 text-card">
        {t.footer.languagesHeading}
      </h2>
      <ul className="grid gap-1.5 text-body-s">
        {shownLocales.map((code) => {
          const meta = localeMeta[code]
          const name = (
            <span lang={code} dir={meta.dir}>
              {meta.nativeName}
            </span>
          )
          const status = (text: string) => (
            <span className="text-label font-normal text-fg-muted">{text}</span>
          )
          return (
            <li key={code} className="flex items-center justify-between gap-3">
              {code === locale ? (
                <>
                  <b aria-current="true" className="font-semibold">
                    {name}
                  </b>
                  <span className="rounded-[6px] bg-accent px-[7px] py-px text-[0.8125rem] text-on-accent">
                    {t.language.statusCurrent}
                  </span>
                </>
              ) : available.includes(code) ? (
                <>
                  <Link
                    href={hrefFor(code)}
                    hrefLang={meta.hreflang}
                    className="font-semibold text-brand-strong underline underline-offset-[3px]"
                  >
                    {name}
                  </Link>
                  {status(t.language.statusAvailable)}
                </>
              ) : (
                <>
                  {name}
                  {status(
                    inReview.includes(code)
                      ? t.language.statusInReview
                      : t.language.statusUnavailable,
                  )}
                </>
              )}
            </li>
          )
        })}
      </ul>
    </section>
  )
}
