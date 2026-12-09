import type { Locale } from './config'
import ar from './dictionaries/ar'
import en from './dictionaries/en'
import fr, { type Dictionary } from './dictionaries/fr'
import he from './dictionaries/he'

export type { Dictionary }
export * from './config'

const dictionaries: Record<Locale, Dictionary> = { fr, en, ar, he }

export function getDictionary(locale: Locale): Dictionary {
  return dictionaries[locale]
}

/** Interpolation simple : `format('Page {page}', { page: 2 })`. */
export function format(template: string, vars: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (match, key: string) =>
    key in vars ? String(vars[key]) : match,
  )
}
