import type { Locale } from '@/lib/i18n/config'

/** URLs des équivalents de la page courante, uniquement pour les locales disponibles. */
export type Alternates = Partial<Record<Locale, string>>

export type NavItem = { key: string; href: string; label: string; current?: boolean }

/** Rubrique courante (état de navigation de l’en-tête). */
export type CurrentSection = 'news' | 'projects'
