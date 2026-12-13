/**
 * Langues ouvertes au public (décision D5).
 *
 * `PUBLIC_LOCALES` (ex. `fr,en`) fixe la liste ; à défaut : `fr,en` sur le site de production
 * (même test que robots.txt : `isProductionSite`), toutes les langues ailleurs (dev, previews). Le français est toujours public. Une langue hors liste
 * répond 404 (proxy) et n’apparaît ni au sitemap, ni en hreflang, ni dans le sélecteur.
 * AR / HE ne sont pas activés en production tant qu’AJM ne l’a pas décidé.
 *
 * Module pur (lit seulement l’environnement) : utilisable par `proxy.ts` et les composants serveur.
 */
import { isProductionSite } from '@/lib/site-url'

import { defaultLocale, isLocale, locales, type Locale } from './config'

const productionDefault: readonly Locale[] = ['fr', 'en']

export function publicLocales(env: NodeJS.ProcessEnv = process.env): Locale[] {
  const raw = env.PUBLIC_LOCALES?.trim()
  const listed = raw
    ? raw
        .split(',')
        .map((s) => s.trim().toLowerCase())
        .filter(isLocale)
    : isProductionSite(env)
      ? [...productionDefault]
      : [...locales]
  const set = new Set<Locale>([defaultLocale, ...listed])
  return locales.filter((l) => set.has(l))
}

export function isPublicLocale(locale: Locale, env: NodeJS.ProcessEnv = process.env): boolean {
  return publicLocales(env).includes(locale)
}
