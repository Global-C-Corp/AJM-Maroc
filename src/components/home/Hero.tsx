import Link from 'next/link'

import { Arcade } from '@/components/brand/Arcade'
import { fallbackAttrs, heroLede, heroTitle, pickLocalized } from '@/content/institutional'
import { getDictionary, type Locale } from '@/lib/i18n'
import { homeAnchor, newsPath } from '@/lib/i18n/routes'

/** Classes des deux boutons du bandeau bleu (maquette : `.btn` jaune et `.btn-line`). */
export const onBrandButton = {
  solid:
    'inline-flex min-h-12 items-center rounded-md bg-accent px-[22px] font-semibold text-on-accent transition-colors hover:bg-accent-hover',
  line: 'inline-flex min-h-12 items-center rounded-md px-[22px] font-semibold text-white shadow-[inset_0_0_0_1.5px_rgb(255_255_255/0.7)] transition-colors hover:bg-white/12',
}

/** Hero de la landing : suite du bandeau bleu de l’en-tête, titre, accroche, appels à l’action, arcade. */
export function Hero({ locale }: { locale: Locale }) {
  const t = getDictionary(locale)
  const title = pickLocalized(heroTitle, locale)
  const lede = pickLocalized(heroLede, locale)
  return (
    <section aria-labelledby="hero-title" className="on-brand bg-brand text-on-brand">
      <div className="page-container grid items-end gap-[clamp(24px,4vw,72px)] pt-[clamp(40px,6vw,84px)] pb-[clamp(28px,3vw,44px)] md:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]">
        <h1 id="hero-title" className="max-w-[17ch] text-hero" {...fallbackAttrs(title, locale)}>
          {title.text}
        </h1>
        <div>
          <p
            className="max-w-[46ch] text-body-l text-on-brand-muted"
            {...fallbackAttrs(lede, locale)}
          >
            {lede.text}
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link href={homeAnchor(locale, 'projects')} className={onBrandButton.solid}>
              {t.hero.ctaProjects}
            </Link>
            <Link href={newsPath(locale)} className={onBrandButton.line}>
              {t.hero.ctaNews}
            </Link>
          </div>
        </div>
      </div>
      <Arcade />
    </section>
  )
}
