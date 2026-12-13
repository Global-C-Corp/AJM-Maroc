import 'server-only'

import type { Locale } from '@/lib/i18n/config'
import { publicLocales } from '@/lib/i18n/public'

import { countPosts, newsPageCount } from './queries'

/** Locales publiques (D5) dont l’archive contient au moins une publication (FR toujours). */
export async function archiveLocales(): Promise<Locale[]> {
  const counts = await Promise.all(
    publicLocales().map(async (l) => [l, l === 'fr' ? 1 : await countPosts(l)] as const),
  )
  return counts.filter(([, n]) => n > 0).map(([l]) => l)
}

/** Locales publiques dans lesquelles la page `page` de l’archive existe. */
export async function archivePageLocales(page: number): Promise<Locale[]> {
  const counts = await Promise.all(
    publicLocales().map(async (l) => [l, await countPosts(l)] as const),
  )
  return counts.filter(([, n]) => page <= newsPageCount(n)).map(([l]) => l)
}

/** `[n]` d’une route de pagination : entier ≥ 2 écrit sans zéro initial, sinon null (404). */
export function parsePageParam(raw: string): number | null {
  if (!/^[1-9]\d{0,3}$/.test(raw)) return null
  const n = Number(raw)
  return n >= 2 ? n : null
}
