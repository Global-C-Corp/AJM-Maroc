/**
 * Configuration des locales AJM.
 * Module pur (sans dépendance serveur) : utilisable dans `proxy.ts`, les composants
 * serveur, les composants client et la configuration Payload.
 */
export const locales = ['fr', 'en', 'ar', 'he'] as const
export type Locale = (typeof locales)[number]

/** Le français est la langue source éditoriale. */
export const defaultLocale: Locale = 'fr'
export const sourceLocale: Locale = 'fr'
/** Locales produites par la traduction automatique. */
export const targetLocales = ['en', 'ar', 'he'] as const satisfies readonly Locale[]
export type TargetLocale = (typeof targetLocales)[number]

export type Direction = 'ltr' | 'rtl'

export const localeMeta: Record<
  Locale,
  { dir: Direction; nativeName: string; frenchName: string; ogLocale: string; hreflang: string }
> = {
  fr: {
    dir: 'ltr',
    nativeName: 'Français',
    frenchName: 'Français',
    ogLocale: 'fr_FR',
    hreflang: 'fr',
  },
  en: {
    dir: 'ltr',
    nativeName: 'English',
    frenchName: 'Anglais',
    ogLocale: 'en_US',
    hreflang: 'en',
  },
  ar: { dir: 'rtl', nativeName: 'العربية', frenchName: 'Arabe', ogLocale: 'ar_MA', hreflang: 'ar' },
  he: { dir: 'rtl', nativeName: 'עברית', frenchName: 'Hébreu', ogLocale: 'he_IL', hreflang: 'he' },
}

export function isLocale(value: unknown): value is Locale {
  return typeof value === 'string' && (locales as readonly string[]).includes(value)
}

export function isTargetLocale(value: unknown): value is TargetLocale {
  return typeof value === 'string' && (targetLocales as readonly string[]).includes(value)
}

export function getDirection(locale: Locale): Direction {
  return localeMeta[locale].dir
}

/** Locale BCP 47 utilisée pour `Intl` (formats de date). */
export const intlLocale: Record<Locale, string> = {
  fr: 'fr-FR',
  en: 'en-GB',
  ar: 'ar-MA',
  he: 'he-IL',
}
