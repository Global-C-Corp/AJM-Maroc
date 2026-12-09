import { AJMButtonLink } from '@/components/ui/Button'
import { heroTitle, pickLocalized } from '@/content/institutional'
import { getDictionary, type Locale } from '@/lib/i18n'
import { homeAnchor, newsPath } from '@/lib/i18n/routes'

import { ArcadeMotif } from './ArcadeMotif'

export function Hero({ locale }: { locale: Locale }) {
  const t = getDictionary(locale)
  const title = pickLocalized(heroTitle, locale)
  return (
    <section
      aria-labelledby="hero-title"
      className="on-brand relative isolate overflow-hidden bg-brand text-on-brand"
    >
      <ArcadeMotif className="pointer-events-none absolute inset-y-0 end-0 -z-10 h-full w-full text-white opacity-90 md:w-3/5" />
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-linear-to-r from-brand via-brand/95 to-brand/40 rtl:bg-linear-to-l"
      />
      <div className="page-container flex min-h-[min(80vh,40rem)] flex-col justify-center section-pad">
        <p
          className="mb-5 inline-flex w-fit items-center gap-3 text-label font-semibold tracking-[0.12em] text-on-brand-muted uppercase"
          lang="fr"
        >
          <span aria-hidden="true" className="h-[3px] w-10 rounded-full bg-accent" />
          {t.hero.eyebrow}
        </p>
        <h1
          id="hero-title"
          lang={title.lang !== locale ? title.lang : undefined}
          dir={title.lang !== locale ? 'ltr' : undefined}
          className="max-w-[18ch] text-display-xl"
        >
          {title.text}
        </h1>
        <div className="mt-10 flex flex-wrap gap-3">
          <AJMButtonLink href={homeAnchor(locale, 'projects')} variant="accent" arrow>
            {t.hero.ctaProjects}
          </AJMButtonLink>
          <AJMButtonLink href={newsPath(locale)} variant="on-brand">
            {t.hero.ctaNews}
          </AJMButtonLink>
        </div>
      </div>
    </section>
  )
}
