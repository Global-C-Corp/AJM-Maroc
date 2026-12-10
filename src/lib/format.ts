import { format as interpolate, getDictionary, intlLocale, type Locale } from '@/lib/i18n'

const TIME_ZONE = 'Africa/Casablanca'

export function formatDate(value: string | null | undefined, locale: Locale): string | null {
  if (!value) return null
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return null
  return new Intl.DateTimeFormat(intlLocale[locale], {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: TIME_ZONE,
  }).format(date)
}

/** « 12 mars 2026 » ou « du 12 au 14 mars 2026 » (format localisé). */
export function formatDateRange(
  start: string | null | undefined,
  end: string | null | undefined,
  locale: Locale,
): string | null {
  const s = formatDate(start, locale)
  if (!s) return null
  const e = formatDate(end, locale)
  if (!e || e === s) return s
  return interpolate(getDictionary(locale).article.dateRange, { start: s, end: e })
}

export function isoDate(value: string | null | undefined): string | undefined {
  if (!value) return undefined
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? undefined : date.toISOString()
}

export { cx } from './cx'

/** Séparateur d’énumération affiché entre des éléments liés (virgule arabe en AR). */
export function listSeparator(locale: Locale): string {
  return locale === 'ar' ? '، ' : ', '
}
