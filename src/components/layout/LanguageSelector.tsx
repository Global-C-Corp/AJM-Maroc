'use client'

import { Popover } from '@base-ui/react/popover'

import { Glyph } from '@/components/ui/Glyph'
import { localeMeta, type Locale } from '@/lib/i18n/config'

import type { Alternates } from './types'

type Props = {
  locale: Locale
  alternates: Alternates
  /** Langues publiques (D5), dans l’ordre d’affichage. */
  shownLocales: Locale[]
  labels: {
    label: string
    choose: string
    current: string
    unavailable: string
    statusCurrent: string
    statusAvailable: string
    statusUnavailable: string
  }
}

/** Bouton « FR ▾ » des maquettes : contour blanc sur le bandeau de marque. */
export const onBrandTrigger =
  'inline-flex min-h-11 items-center gap-1.5 rounded-md px-3.5 text-[0.9375rem] font-semibold shadow-[inset_0_0_0_1.5px_rgb(255_255_255/0.6)] transition-colors hover:bg-white/12 data-[popup-open]:bg-white/12'

export const dropdownPanel =
  'min-w-60 origin-[var(--transform-origin)] rounded-lg border border-border bg-surface p-2 text-fg shadow-[0_10px_24px_rgb(0_0_0/0.18)] transition-[opacity,scale] duration-150 data-[ending-style]:scale-95 data-[ending-style]:opacity-0 data-[starting-style]:scale-95 data-[starting-style]:opacity-0'

/**
 * Sélecteur de langue : chaque langue affiche son statut pour la page courante (actuelle,
 * disponible, pas encore). Seules les traductions réellement disponibles sont des liens ;
 * aucune redirection silencieuse vers une autre langue.
 */
export function LanguageSelector({ locale, alternates, shownLocales, labels }: Props) {
  return (
    <Popover.Root>
      <Popover.Trigger
        className={onBrandTrigger}
        aria-label={`${locale.toUpperCase()} — ${labels.choose} (${labels.label} : ${localeMeta[locale].nativeName})`}
      >
        <span aria-hidden="true" className="uppercase">
          {locale}
        </span>
        <Glyph name="chevron-down" size={16} />
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Positioner sideOffset={8} align="end" className="z-50">
          <Popover.Popup className={dropdownPanel}>
            <Popover.Title className="visually-hidden">{labels.label}</Popover.Title>
            <ul className="grid">
              {shownLocales.map((code) => {
                const meta = localeMeta[code]
                const href = alternates[code]
                const name = (
                  <span lang={code} dir={meta.dir}>
                    {meta.nativeName}
                  </span>
                )
                const row = 'flex items-center justify-between gap-3 rounded-md px-3 py-[11px]'
                if (code === locale) {
                  return (
                    <li key={code}>
                      <span aria-current="true" className={row}>
                        <b className="font-semibold">{name}</b>
                        <span className="rounded-[6px] bg-accent px-[7px] py-px text-[0.8125rem] text-on-accent">
                          {labels.statusCurrent}
                          <span className="visually-hidden"> ({labels.current})</span>
                        </span>
                      </span>
                    </li>
                  )
                }
                if (!href) {
                  return (
                    <li key={code}>
                      <span aria-disabled="true" className={`${row} text-fg-muted`}>
                        {name}
                        <span className="text-[0.8125rem]">
                          {labels.statusUnavailable}
                          <span className="visually-hidden"> ({labels.unavailable})</span>
                        </span>
                      </span>
                    </li>
                  )
                }
                return (
                  <li key={code}>
                    <a href={href} hrefLang={meta.hreflang} className={`${row} hover:bg-bg-subtle`}>
                      {name}
                      <span className="text-[0.8125rem] text-fg-muted">
                        {labels.statusAvailable}
                      </span>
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
