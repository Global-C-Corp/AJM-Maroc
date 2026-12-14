import { formatMonth, languageName } from '@/lib/format'
import { intlLocale, type Locale } from '@/lib/i18n'

const TIME_ZONE = 'Africa/Casablanca'

/** Première lettre en majuscule, selon la langue (« juin 2018 » → « Juin 2018 »). */
export function capitalize(value: string, locale: Locale): string {
  if (!value) return value
  return value.charAt(0).toLocaleUpperCase(intlLocale[locale]) + value.slice(1)
}

/**
 * Taille d’un fichier en unités décimales (comme la limite de 25 Mo) : « 3,2 Mo » (fr),
 * « 3.2 MB » (en) ; sous 1 Mo, kilo-octets sans décimale (« 48 ko »).
 */
export function formatFileSize(bytes: number | null | undefined, locale: Locale): string | null {
  if (typeof bytes !== 'number' || !Number.isFinite(bytes) || bytes <= 0) return null
  const tag = intlLocale[locale]
  if (bytes >= 1_000_000) {
    return new Intl.NumberFormat(tag, {
      style: 'unit',
      unit: 'megabyte',
      unitDisplay: 'short',
      maximumFractionDigits: 1,
    }).format(bytes / 1_000_000)
  }
  return new Intl.NumberFormat(tag, {
    style: 'unit',
    unit: 'kilobyte',
    unitDisplay: 'short',
    maximumFractionDigits: 0,
  }).format(Math.max(1, bytes / 1000))
}

/** Langue du fichier dans la langue de la page, avec majuscule : « Français », « French ». */
export function documentLanguageLabel(code: string, locale: Locale): string {
  return capitalize(languageName(code, locale), locale)
}

/** Mois du document, avec majuscule : « Juin 2018 », « June 2018 ». */
export function formatDocumentMonth(
  value: string | null | undefined,
  locale: Locale,
): string | null {
  const month = formatMonth(value, locale)
  return month ? capitalize(month, locale) : null
}

/** Année et mois (fuseau du Maroc, comme l’affichage) : `{ year: '2018', month: '2018-06' }`. */
export function documentMonthParts(
  value: string | null | undefined,
): { year: string; month: string } | null {
  if (!value) return null
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return null
  const parts = new Intl.DateTimeFormat('en-CA', {
    year: 'numeric',
    month: '2-digit',
    timeZone: TIME_ZONE,
  }).formatToParts(date)
  const year = parts.find((p) => p.type === 'year')?.value
  const month = parts.find((p) => p.type === 'month')?.value
  return year && month ? { year, month: `${year}-${month}` } : null
}

/** Formes plurielles CLDR (`Intl.PluralRules`) ; `other` est toujours présent. */
export type PluralForms = Partial<Record<Intl.LDMLPluralRule, string>> & { other: string }

/** Choisit la forme plurielle de `n` et remplace `{n}` (chiffres de la langue). */
export function plural(forms: PluralForms, n: number, locale: Locale): string {
  const tag = intlLocale[locale]
  const rule = new Intl.PluralRules(tag).select(n)
  const template = forms[rule] ?? forms.other
  return template.replace(/\{n\}/g, new Intl.NumberFormat(tag).format(n))
}
