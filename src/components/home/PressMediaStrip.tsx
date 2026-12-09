import { getDictionary, type Locale } from '@/lib/i18n'
import { homeSections } from '@/lib/i18n/routes'
import type { PressMedia } from '@/payload-types'

import { PressMarquee } from './PressMarquee'
import { PressMediaItem } from './PressMediaItem'

export function PressMediaStrip({ items, locale }: { items: PressMedia[]; locale: Locale }) {
  if (!items.length) return null
  const t = getDictionary(locale)
  return (
    <section
      id={homeSections.press}
      aria-labelledby="press-title"
      className="overflow-hidden section-pad"
    >
      <div className="page-container">
        <p className="text-label font-semibold tracking-[0.12em] text-brand uppercase">
          {t.press.subheading}
        </p>
        <h2 id="press-title" className="mt-2 text-h2 text-deep">
          {t.press.heading}
        </h2>
        <div className="mt-8">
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
