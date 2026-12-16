import { fallbackAttrs, pickLocalized, pressIntro } from '@/content/institutional'
import { getDictionary, type Locale } from '@/lib/i18n'
import { homeSections } from '@/lib/i18n/routes'
import type { PressMedia } from '@/payload-types'

import { PressMarquee } from './PressMarquee'
import { PressMediaItem } from './PressMediaItem'

/** « Ils parlent d’AJM » : bandeau défilant de logos de médias (collection Presse). */
export function PressMediaStrip({ items, locale }: { items: PressMedia[]; locale: Locale }) {
  if (!items.length) return null
  const t = getDictionary(locale)
  const intro = pickLocalized(pressIntro, locale)
  return (
    <section
      id={homeSections.press}
      aria-labelledby="press-title"
      className="py-[clamp(40px,5vw,72px)]"
    >
      <div className="page-container">
        <h2 id="press-title" className="text-section-s">
          {t.press.heading}
        </h2>
        <p className="mt-3 max-w-[62ch] text-fg-muted" {...fallbackAttrs(intro, locale)}>
          {intro.text}
        </p>
        <div className="mt-6">
          <PressMarquee
            labels={{ pause: t.press.pause, play: t.press.play }}
            items={items.map((item) => (
              <li key={item.id}>
                <PressMediaItem item={item} locale={locale} externalLabel={t.common.externalLink} />
              </li>
            ))}
            duplicate={items.map((item) => (
              <li key={`dup-${item.id}`}>
                <PressMediaItem
                  item={item}
                  locale={locale}
                  externalLabel={t.common.externalLink}
                  hidden
                />
              </li>
            ))}
          />
        </div>
      </div>
    </section>
  )
}
