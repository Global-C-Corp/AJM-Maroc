import { expect, test, type Page } from '@playwright/test'

/**
 * Audit de repli : aucune page arabe ou hébraïque ne doit afficher de texte français (repli de
 * locale, libellé codé en dur, champ non localisé). Seuls sont admis : le nom officiel de
 * l’association, les noms de langues du sélecteur (endonymes), les noms de médias et les titres
 * d’articles de presse cités dans leur langue d’origine, marqués `lang`.
 * Ignoré si la langue n’est pas publique dans l’environnement testé (404).
 */
const locales = ['ar', 'he'] as const
const endonyms = new Set(['Français', 'English', 'العربية', 'עברית'])
const allowedLatin = [
  'Association Les Amis du Judaïsme Marocain',
  'Les Amis du Judaïsme Marocain',
  'Une Histoire Juive du Maroc',
  // Noms de médias (marques) de la revue de presse.
  'La MAP',
  'Le360',
]
const frenchWords =
  /(?<![\p{L}’'])(le|la|les|des|du|une|est|sont|dans|pour|avec|sur|par|qui|que|et|aux|cette|nous|vous|été|lire|voir|publié|actualités)(?![\p{L}’'])/iu

async function audit(page: Page, locale: string) {
  await expect(page.locator('html')).toHaveAttribute('lang', locale)
  await expect(page.locator('html')).toHaveAttribute('dir', 'rtl')
  const { foreign, text } = await page.evaluate(
    ({ locale, endonyms }) => {
      const tagged = [...document.body.querySelectorAll('[lang]')].filter(
        (el) => el.getAttribute('lang') !== locale,
      )
      const foreign = tagged
        .filter((el) => !endonyms.includes((el.textContent ?? '').trim()))
        // Titre d’article de presse cité dans sa langue (lien externe ou texte masqué de logo).
        .filter((el) => !el.closest('a[target="_blank"], .visually-hidden'))
        .map((el) => `${el.tagName.toLowerCase()}[lang=${el.getAttribute('lang')}]`)
      const clone = document.body.cloneNode(true) as HTMLElement
      clone.querySelectorAll('[lang], script, style, template').forEach((el) => el.remove())
      const alts = [...document.querySelectorAll('img[alt]')].map((img) => img.getAttribute('alt'))
      return { foreign, text: [clone.textContent ?? '', document.title, ...alts].join('\n') }
    },
    { locale, endonyms: [...endonyms] },
  )
  expect(foreign, 'éléments marqués dans une autre langue').toEqual([])
  const latin = allowedLatin.reduce((t, name) => t.split(name).join(' '), text)
  const french = (latin.match(/[A-Za-zÀ-ÿ][A-Za-zÀ-ÿ’'\- ]*[A-Za-zÀ-ÿ]/g) ?? []).filter((run) =>
    frenchWords.test(run),
  )
  expect(french, 'texte français visible').toEqual([])
}

for (const locale of locales) {
  test.describe(`${locale} : aucune page en repli français`, () => {
    test.beforeEach(async ({ page }) => {
      const response = await page.request.get(`/${locale}/`)
      test.skip(response.status() === 404, `langue ${locale} non publique ici`)
    })

    for (const path of ['', 'actualites/', 'projets/', 'projets/madem/']) {
      test(`/${locale}/${path}`, async ({ page }) => {
        const response = await page.goto(`/${locale}/${path}`)
        test.skip(response?.status() === 404, 'page absente de ce jeu de données')
        await audit(page, locale)
      })
    }

    test('trois articles', async ({ page }) => {
      await page.goto(`/${locale}/actualites/`)
      const links = await page
        .locator(`main a[href^="/${locale}/actualites/"]:not([href*="/page/"])`)
        .evaluateAll((as) => [
          ...new Set(
            as
              .map((a) => a.getAttribute('href') ?? '')
              .filter((href) => /\/actualites\/[^/?#]+\/$/.test(href)),
          ),
        ])
      test.skip(links.length === 0, 'aucun article publié dans cette langue')
      for (const href of links.slice(0, 3)) {
        await page.goto(href)
        await audit(page, locale)
      }
    })
  })
}
