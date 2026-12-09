/**
 * Génère `public/og-default.png` (1200 × 630), image de partage par défaut.
 * Typographique uniquement (aucun logo inventé — TODO(AJM): logo définitif).
 * Nécessite les polices Zilla Slab (700) et IBM Plex Sans (500) installées localement (fontconfig).
 *   pnpm tsx scripts/generate-og-default.ts
 */
import path from 'node:path'

import sharp from 'sharp'

const W = 1200
const H = 630

const title = ['Préservation et promotion', 'du patrimoine Judéo-Marocain']
const eyebrow = 'LES AMIS DU JUDAÏSME MAROCAIN — AJM'

// Motif d’arcades (rappel du hero), en filigrane côté droit.
const arches = Array.from({ length: 4 }, (_, i) => {
  const x = 760 + i * 120
  return `<path d="M${x} 630 V300 a60 60 0 0 1 120 0 V630" fill="none" stroke="#ffffff" stroke-opacity="0.16" stroke-width="3"/>`
}).join('')

const svg = `
<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
  <defs>
    <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#145dff"/>
      <stop offset="1" stop-color="#0f38be"/>
    </linearGradient>
  </defs>
  <rect width="${W}" height="${H}" fill="url(#g)"/>
  ${arches}
  <rect x="80" y="150" width="64" height="6" rx="3" fill="#ffd528"/>
  <text x="80" y="210" font-family="IBM Plex Sans" font-weight="500" font-size="24" letter-spacing="3" fill="#d7e8ff">${eyebrow}</text>
  <text font-family="Zilla Slab" font-weight="700" font-size="68" fill="#ffffff">
    <tspan x="80" y="320">${title[0]}</tspan>
    <tspan x="80" y="400">${title[1]}</tspan>
  </text>
  <text x="80" y="540" font-family="IBM Plex Sans" font-weight="500" font-size="26" fill="#ffffff" fill-opacity="0.85">ajm-maroc.org</text>
</svg>`

async function main() {
  const out = path.resolve(process.cwd(), 'public/og-default.png')
  await sharp(Buffer.from(svg)).png({ compressionLevel: 9 }).toFile(out)
  console.log(`✓ ${out}`)
}

void main()
