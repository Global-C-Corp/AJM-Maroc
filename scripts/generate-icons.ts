/**
 * Extrait un sous-ensemble d’icônes « Streamline Flex Color » (Iconify) dans
 * `src/components/ui/icons.generated.ts` afin de ne pas embarquer le set complet.
 *
 * Licence du set : CC BY 4.0 — attribution affichée dans le footer.
 * Usage : pnpm tsx scripts/generate-icons.ts
 */
import { readFileSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import path from 'node:path'

import { getIconData } from '@iconify/utils'
import type { IconifyJSON } from '@iconify/types'

const require = createRequire(import.meta.url)
const setPath = require.resolve('@iconify-json/streamline-flex-color/icons.json')
const set = JSON.parse(readFileSync(setPath, 'utf8')) as IconifyJSON

/** Liste fermée des icônes utilisées par le site. Ajouter ici puis régénérer. */
export const ICON_NAMES = [
  'airport-plane',
  'book-reading',
  'calendar-mark',
  'camera-video',
  'check-square',
  'dictionary-language-book',
  'earth-1',
  'film',
  'filter-2',
  'graduation-cap',
  'group-meeting-approval',
  'home-2',
  'information-circle',
  'link-chain',
  'location-pin-3',
  'mail-send-envelope',
  'megaphone-1',
  'music-note-circle',
  'news-paper',
  'office-building-1',
  'party-popper',
  'phone',
  'pictures-folder-memories',
  'presentation',
  'school',
  'shield-1',
  'theater-mask',
  'user-collaborate-group',
  'warning-diamond',
  'watchtower-castle',
  'zoom-in',
] as const

const out: Record<string, { body: string; width: number; height: number }> = {}
for (const name of ICON_NAMES) {
  const data = getIconData(set, name)
  if (!data) throw new Error(`Icône introuvable dans streamline-flex-color : ${name}`)
  out[name] = {
    body: data.body,
    width: data.width ?? set.width ?? 16,
    height: data.height ?? set.height ?? 16,
  }
}

const file = `/* Fichier généré par scripts/generate-icons.ts — ne pas modifier à la main. */
/* Icônes : Streamline Flex Color (https://www.streamlinehq.com) — licence CC BY 4.0. */

export const ICONS = ${JSON.stringify(out, null, 2)} as const

export type IconName = keyof typeof ICONS
`
const dest = path.resolve(import.meta.dirname, '../src/components/ui/icons.generated.ts')
writeFileSync(dest, file)
console.log(`✓ ${ICON_NAMES.length} icônes écrites dans ${path.relative(process.cwd(), dest)}`)
