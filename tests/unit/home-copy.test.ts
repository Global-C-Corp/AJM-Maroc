import { describe, expect, it } from 'vitest'

import {
  heroLede,
  heroTitle,
  institutionalParagraphs,
  institutionalText,
  pickLocalized,
  projectSeeds,
} from '@/content/institutional'
import { format, getDictionary } from '@/lib/i18n'

describe('rédaction institutionnelle de la page d’accueil', () => {
  it('affiche le titre validé et les trois paragraphes de présentation', () => {
    expect(heroTitle.fr).toBe(
      'Préservation, valorisation et transmission du patrimoine judéo-marocain',
    )
    expect(heroLede.fr).not.toContain('millénaire')
    expect(institutionalParagraphs(institutionalText.fr)).toHaveLength(3)
    for (const locale of ['en', 'ar', 'he'] as const) {
      expect(pickLocalized(heroTitle, locale)).toEqual({ text: heroTitle[locale], lang: locale })
      expect(institutionalParagraphs(institutionalText[locale] ?? '')).toHaveLength(3)
    }
    // Repli explicite (lang="fr") uniquement si une traduction manque.
    expect(pickLocalized({ fr: 'Texte' }, 'ar')).toEqual({ text: 'Texte', lang: 'fr' })
  })

  it('conserve le nombre dynamique de projets et les onze descriptions', () => {
    expect(projectSeeds).toHaveLength(11)
    expect(format(getDictionary('fr').projects.intro, { n: 11 })).toContain('11 projets')
    expect(projectSeeds.every((project) => project.description.length > 0)).toBe(true)
  })
})
