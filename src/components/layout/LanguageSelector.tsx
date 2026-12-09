'use client'

import { Popover } from '@base-ui/react/popover'

import { Glyph } from '@/components/ui/Glyph'
import { cx } from '@/lib/cx'
import { localeMeta, locales, type Locale } from '@/lib/i18n/config'

import type { Alternates } from './types'

type Props = {
  locale: Locale
  alternates: Alternates
  labels: { label: string; choose: string; current: string; unavailable: string }
  tone?: 'default' | 'on-brand'
  className?: string
}

/**
 * Sélecteur de langue : seules les traductions réellement disponibles sont des liens ;
 * les autres locales prévues sont affichées comme indisponibles (pas de redirection silencieuse).
 */
export function LanguageSelector({
  locale,
  alternates,
  labels,
  tone = 'default',
  className,
}: Props) {
  return (
    <Popover.Root>
      <Popover.Trigger
        className={cx(
          'inline-flex min-h-11 items-center gap-1.5 rounded-md px-2.5 text-label transition-colors',
          tone === 'on-brand'
            ? 'text-on-brand hover:bg-white/10'
            : 'text-fg hover:bg-bg-subtle data-[popup-open]:bg-bg-subtle',
          className,
        )}
        aria-label={`${labels.choose} — ${labels.label} : ${localeMeta[locale].nativeName}`}
      >
        <Glyph name="globe" size={18} />
        <span aria-hidden="true" className="font-semibold uppercase">
          {locale}
        </span>
        <Glyph name="chevron-down" size={16} />
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Positioner sideOffset={8} align="end" className="z-50">
          <Popover.Popup className="min-w-56 origin-[var(--transform-origin)] rounded-lg border border-border bg-surface p-2 shadow-raised transition-[opacity,scale] duration-150 data-[ending-style]:scale-95 data-[ending-style]:opacity-0 data-[starting-style]:scale-95 data-[starting-style]:opacity-0">
            <Popover.Title className="px-3 pt-2 pb-1 text-label text-fg-muted">
              {labels.label}
            </Popover.Title>
            <ul className="flex flex-col">
              {locales.map((code) => {
                const meta = localeMeta[code]
                const href = alternates[code]
                const isCurrent = code === locale
                const content = (
                  <>
                    <span className="flex-1" lang={code} dir={meta.dir}>
                      {meta.nativeName}
                    </span>
                    <span className="text-label text-fg-muted uppercase" aria-hidden="true">
                      {code}
                    </span>
                  </>
                )
                if (isCurrent) {
                  return (
                    <li key={code}>
                      <span
                        aria-current="true"
                        className="flex items-center gap-3 rounded-md bg-bg-subtle px-3 py-2.5 font-semibold text-brand-strong"
                      >
                        <Glyph name="check" size={16} />
                        {content}
                        <span className="visually-hidden">({labels.current})</span>
                      </span>
                    </li>
                  )
                }
                if (!href) {
                  return (
                    <li key={code}>
                      <span
                        aria-disabled="true"
                        className="flex items-center gap-3 rounded-md px-3 py-2.5 text-fg-muted"
                      >
                        <span className="inline-block w-4" aria-hidden="true" />
                        {content}
                        <span className="visually-hidden">({labels.unavailable})</span>
                      </span>
                    </li>
                  )
                }
                return (
                  <li key={code}>
                    <a
                      href={href}
                      hrefLang={meta.hreflang}
                      className="flex items-center gap-3 rounded-md px-3 py-2.5 text-fg hover:bg-bg-subtle"
                    >
                      <span className="inline-block w-4" aria-hidden="true" />
                      {content}
                    </a>
                  </li>
                )
              })}
            </ul>
          </Popover.Popup>
        </Popover.Positioner>
      </Popover.Portal>
    </Popover.Root>
  )
}
