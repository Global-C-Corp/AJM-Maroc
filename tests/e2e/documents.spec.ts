import AxeBuilder from '@axe-core/playwright'
import { expect, type Page, test } from '@playwright/test'

import { makeTestPdf } from '../helpers/pdf'

/**
 * Documents PDF (pages projet et articles), base de test seedée avec les fixtures :
 *
 *   pnpm payload run tests/e2e/fixtures/documents.ts -- setup
 *
 * (avec `E2E_ADMIN_PASSWORD` pour les tests de l’admin), puis `teardown` après les tests.
 * Constantes reprises de la fixture : l’importer lancerait Payload dans Playwright.
 */
const PREFIX = 'ajm-fixture-e2e-'
const A = `/documents/${PREFIX}brochure-2018.pdf`
const B = `/documents/${PREFIX}programme-2016.pdf`
const C = `/documents/${PREFIX}rapport-2019.pdf`
const PROJECT = '/projets/madem/'
const EMPTY_PROJECT = '/projets/projets-educatifs/'
// Articles de démonstration de madem, par id croissant : 1 (lié à A), 6 (A, B, C), 11 (lié à B).
const POST_LINKED_A = '/actualites/demo-publication-1/'
const POST_THREE = '/actualites/demo-publication-6/'
const POST_LINKED_B = '/actualites/demo-publication-11/'
const ADMIN_EMAIL = 'e2e-documents@example.test'
const ADMIN_PASSWORD = process.env.E2E_ADMIN_PASSWORD

test.beforeAll(async ({ request }) => {
  const response = await request.head(A)
  test.skip(response.status() !== 200, 'fixtures documents absentes (voir l’en-tête du fichier)')
})

async function graphNodes(page: Page): Promise<Array<Record<string, unknown>>> {
  const blocks = await page.locator('script[type="application/ld+json"]').allTextContents()
  return blocks.flatMap((text) => JSON.parse(text)['@graph'] as Array<Record<string, unknown>>)
}

async function expectNoSeriousAxeViolations(page: Page) {
  const results = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
    .analyze()
  const serious = results.violations
    .filter((v) => v.impact === 'serious' || v.impact === 'critical')
    .map((v) => `${v.id} (${v.impact}): ${v.nodes.map((n) => n.target.join(' ')).join(' | ')}`)
  expect(serious).toEqual([])
}

/** Textes de la méta d’un document, séparateurs CSS exclus. */
const metaParts = (page: Page, selector: string) =>
  page
    .locator(selector)
    .evaluate((el) => [...el.children].map((child) => child.textContent?.replace(/\s/g, ' ')))

test.describe('page projet', () => {
  test('section, fait du bandeau, fiche et lien de chronologie', async ({ page }) => {
    await page.goto(PROJECT)
    const section = page.locator('section#documents')
    await expect(section).toHaveCount(1)
    await expect(section.getByRole('heading', { level: 2 })).toHaveText('Documents du projet')
    await expect(section.locator('ul > li')).toHaveCount(2)

    const hrefs = await section
      .getByRole('link', { name: 'Télécharger' })
      .evaluateAll((links) => links.map((a) => a.getAttribute('href')))
    expect(hrefs).toEqual([A, B])
    for (const href of hrefs) expect(href).toMatch(/^\/documents\/[a-z0-9-]+\.pdf$/)

    const first = section.locator('li').first()
    // La liste reprend la vraie couverture du PDF A ; B conserve le repli décoratif.
    const cover = first.locator('img')
    await expect(cover).toHaveCount(1)
    await expect(cover).toHaveAttribute('alt', '')
    await cover.evaluate((img) => (img as HTMLImageElement).decode())
    await expect(section.locator('li').nth(1).locator('img')).toHaveCount(0)
    await expect(section.locator('li').nth(1).locator('[aria-hidden="true"] svg')).toBeAttached()
    expect(await metaParts(page, '#documents li:first-child [id$="-m"]')).toEqual([
      'PDF',
      '51 ko',
      'Français',
      'Juin 2018',
    ])
    await expect(first.locator('time')).toHaveAttribute('datetime', '2018-06')
    await expect(
      first.getByRole('link', { name: /Publication de démonstration n° 1$/ }),
    ).toBeVisible()

    // Bouton : lien direct, onglet courant, attributs de mesure.
    const button = first.getByRole('link', { name: 'Télécharger' })
    await expect(button).toHaveAttribute('type', 'application/pdf')
    await expect(button).toHaveAttribute('hreflang', 'fr')
    await expect(button).not.toHaveAttribute('target', /.*/)
    await expect(button).not.toHaveAttribute('download', /.*/)
    await expect(button).toHaveAttribute('data-doc-type', 'brochure')
    await expect(button).toHaveAttribute('data-doc-project', 'madem')
    await expect(button).toHaveAccessibleDescription(/Fixture A — brochure.*Juin 2018/)
    expect((await button.boundingBox())?.height ?? 0).toBeGreaterThanOrEqual(44)

    await expect(
      page.locator('header').getByRole('link', { name: '2 documents PDF' }),
    ).toHaveAttribute('href', '#documents')
    await expect(page.getByRole('link', { name: '2 PDF à télécharger' }).first()).toHaveAttribute(
      'href',
      '#documents',
    )
    await expect(page.locator(`#editions a[href="${A}"]`)).toContainText('Brochure (PDF, 51')
  })

  test('projet sans document : ni section, ni fait, ni ligne de fiche', async ({ page }) => {
    const response = await page.goto(EMPTY_PROJECT)
    expect(response?.status()).toBe(200)
    await expect(page.locator('#documents')).toHaveCount(0)
    await expect(page.locator('a[href="#documents"]')).toHaveCount(0)
    await expect(page.locator('a[href^="/documents/"]')).toHaveCount(0)
  })

  test('JSON-LD : subjectOf du projet = @id des documents, repris par l’article', async ({
    page,
  }) => {
    await page.goto(PROJECT)
    const nodes = await graphNodes(page)
    const docs = nodes.filter((n) => n['@type'] === 'DigitalDocument').map((n) => n['@id'])
    expect(docs).toHaveLength(2)
    const entity = nodes.find((n) => Array.isArray(n.subjectOf))
    expect((entity?.subjectOf as Array<{ '@id': string }>).map((r) => r['@id'])).toEqual(docs)

    await page.goto(POST_LINKED_A)
    const articleNodes = await graphNodes(page)
    const articleDocs = articleNodes
      .filter((n) => n['@type'] === 'DigitalDocument')
      .map((n) => n['@id'])
    expect(articleDocs).toEqual([docs[0]])
    const articleNode = articleNodes.find((n) => n['@type'] === 'Article')
    expect(JSON.stringify(articleNode)).not.toContain('/documents/')

    // Document non indexable (C) : absent du JSON-LD, présent dans la page.
    await page.goto(POST_THREE)
    const three = await graphNodes(page)
    expect(JSON.stringify(three)).not.toContain(C)
    await expect(page.locator(`a[href="${C}"]`).first()).toBeAttached()
  })
})

test.describe('article', () => {
  test('document lié par relatedPost : carte du bandeau, sans liste en bas', async ({ page }) => {
    await page.goto(POST_LINKED_A)
    const card = page.locator('header aside[aria-label="Document joint"]')
    await expect(card).toHaveCount(1)
    await expect(card.locator('img')).toHaveCount(1)
    await expect(card.locator('img')).toHaveAttribute('alt', '')
    const thumbLink = card.locator(`a[aria-hidden="true"]`)
    await expect(thumbLink).toHaveAttribute('tabindex', '-1')
    await expect(card.getByRole('link')).toHaveCount(1)
    await expect(card.getByRole('link', { name: 'Télécharger' })).toHaveAttribute('href', A)
    await expect(page.locator('#documents-joints')).toHaveCount(0)
    await expect(
      page.getByRole('link', { name: /Tous les documents du projet/ }).first(),
    ).toHaveAttribute('href', `${PROJECT}#documents`)
  })

  test('trois documents : carte du premier, lien et liste complète', async ({ page }) => {
    await page.goto(POST_THREE)
    const card = page.locator('header aside[aria-label="Document joint"]')
    await expect(card.getByRole('link', { name: 'Télécharger' })).toHaveAttribute('href', A)
    await expect(card.getByRole('link', { name: 'Voir les 3 documents' })).toHaveAttribute(
      'href',
      '#documents-joints',
    )
    const list = page.locator('section#documents-joints')
    await expect(list.getByRole('heading', { level: 2 })).toHaveText('Documents joints')
    await expect(list.locator('li')).toHaveCount(3)
    await expect(list.locator('li').first().locator('img')).toHaveCount(1)
  })

  test('sans vignette : couverture CSS, aucune image cassée', async ({ page }) => {
    await page.goto(POST_LINKED_B)
    const card = page.locator('header aside[aria-label="Document joint"]')
    await expect(card.getByRole('link', { name: 'Télécharger' })).toHaveAttribute('href', B)
    await expect(card.locator('img')).toHaveCount(0)
    await expect(card.locator('[aria-hidden="true"] svg').first()).toBeAttached()
    const broken = await page
      .locator('img')
      .evaluateAll(
        (imgs) =>
          imgs.filter(
            (img) => (img as HTMLImageElement).complete && !(img as HTMLImageElement).naturalWidth,
          ).length,
      )
    expect(broken).toBe(0)
  })

  test('vignette : aucun décalage de mise en page dans le bandeau', async ({ page }) => {
    await page.goto(POST_LINKED_A)
    await page.locator('header aside img').evaluate((img) => (img as HTMLImageElement).decode())
    const shift = await page.evaluate(
      () =>
        new Promise<number>((resolve) => {
          const card = document.querySelector('header aside')
          let total = 0
          new PerformanceObserver((list) => {
            for (const entry of list.getEntries() as Array<
              PerformanceEntry & { value: number; sources?: Array<{ node?: Node }> }
            >) {
              if (entry.sources?.some((s) => s.node && card?.contains(s.node))) total += entry.value
            }
          }).observe({ type: 'layout-shift', buffered: true })
          setTimeout(() => resolve(total), 500)
        }),
    )
    expect(shift).toBeLessThan(0.01)
  })

  test('RTL : article arabe en dir=rtl, titre de repli en lang=fr dir=ltr', async ({ page }) => {
    const response = await page.goto(`/ar${POST_THREE}`)
    expect(response?.status()).toBe(200)
    await expect(page.locator('html')).toHaveAttribute('dir', 'rtl')
    const title = page.locator('header aside [id$="-t"]')
    await expect(title).toHaveAttribute('lang', 'fr')
    // Isolé en LTR : ponctuation et parenthèses du titre français à leur place.
    await expect(title).toHaveAttribute('dir', 'ltr')
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    )
    expect(overflow).toBeLessThanOrEqual(0)
  })
})

test('accessibilité (axe) : aucune violation sérieuse ou critique', async ({ page }) => {
  for (const path of [PROJECT, POST_LINKED_A, POST_THREE]) {
    await page.goto(path)
    await expectNoSeriousAxeViolations(page)
  }
})

test('aucun défilement horizontal à 320, 390, 900 et 1440 px', async ({ page, isMobile }) => {
  test.skip(isMobile, 'largeurs pilotées explicitement')
  for (const width of [320, 390, 900, 1440]) {
    await page.setViewportSize({ width, height: 900 })
    for (const path of [PROJECT, POST_LINKED_A, POST_THREE]) {
      await page.goto(path)
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      )
      expect(overflow, `${path} @ ${width}px`).toBeLessThanOrEqual(0)
    }
  }
})

test('clavier : le bouton est le seul arrêt de la carte, focus visible', async ({
  page,
  isMobile,
}) => {
  test.skip(isMobile, 'navigation au clavier sur ordinateur')
  await page.goto(POST_LINKED_A)
  const card = page.locator('header aside')
  const button = card.getByRole('link', { name: 'Télécharger' })
  // Modalité clavier (Tab) puis focus direct : `:focus-visible` s’applique comme au clavier.
  await page.keyboard.press('Tab')
  await button.focus()
  await expect(button).toBeFocused()
  // Focus marine (`--color-focus`) sur la carte blanche, jamais jaune. Sondage : la couleur
  // du contour suit la transition `transition-colors` du bouton.
  await expect
    .poll(() =>
      button.evaluate((el) => {
        const style = getComputedStyle(el)
        return { style: style.outlineStyle, color: style.outlineColor }
      }),
    )
    .toEqual({ style: 'solid', color: 'rgb(17, 34, 90)' })
  // Vignette retirée de l’ordre de tabulation : un seul arrêt dans la carte.
  await page.keyboard.press('Shift+Tab')
  expect(await card.evaluate((el) => el.contains(document.activeElement))).toBe(false)
})

test.describe('admin', () => {
  test.skip(!ADMIN_PASSWORD, 'E2E_ADMIN_PASSWORD absent : compte de test non créé')
  test.setTimeout(180_000)

  // Le cookie de session sert l’admin dans le navigateur ; les appels API du test passent
  // l’en-tête `Authorization: JWT` (Payload refuse un cookie sans en-tête Origin, protection CSRF).
  // Le serveur doit tourner sur l’URL de NEXT_PUBLIC_SITE_URL, sinon l’admin refuse ses propres appels.
  let auth: Record<string, string> = {}

  test.beforeEach(async ({ page, isMobile }) => {
    test.skip(isMobile, 'admin testé sur ordinateur')
    const login = await page.request.post('/api/users/login', {
      data: { email: ADMIN_EMAIL, password: ADMIN_PASSWORD },
    })
    expect(login.ok()).toBe(true)
    auth = { Authorization: `JWT ${((await login.json()) as { token: string }).token}` }
  })

  const mediaId = async (page: Page, publicFilename: string) => {
    const response = await page.request.get(
      `/api/media?where[publicFilename][equals]=${publicFilename}&depth=0&limit=1`,
      { headers: auth },
    )
    const { docs } = (await response.json()) as { docs: Array<{ id: number; thumbnail?: number }> }
    return docs[0]
  }

  test('« Utilisé dans » et suppression refusée avec la liste des pages', async ({ page }) => {
    const a = await mediaId(page, `${PREFIX}brochure-2018.pdf`)
    await page.goto(`/admin/collections/media/${a.id}`)
    const usage = page.getByText('Utilisé dans').locator('..')
    await expect(usage).toContainText('MADEM')
    await expect(usage).toContainText('Publication de démonstration n° 6')

    const response = await page.request.delete(`/api/media/${a.id}`, { headers: auth })
    expect(response.ok()).toBe(false)
    expect(JSON.stringify(await response.json())).toContain('Ce fichier est joint à :')
    expect((await mediaId(page, `${PREFIX}brochure-2018.pdf`))?.id).toBe(a.id)
  })

  test('import d’un PDF : vignette générée, reliée, puis régénérée', async ({ page }) => {
    const name = `${PREFIX}import-2020.pdf`
    const pdf = await makeTestPdf({ title: 'Fixture import', targetBytes: 0 })
    await page.goto('/admin/collections/media/create')
    await page
      .locator('input[type="file"]')
      .setInputFiles({ name, mimeType: 'application/pdf', buffer: Buffer.from(pdf) })
    await page.locator('#action-save').click()
    await expect(page).toHaveURL(/\/admin\/collections\/media\/\d+/)

    try {
      await expect
        .poll(async () => (await mediaId(page, name))?.thumbnail ?? null, { timeout: 60_000 })
        .not.toBeNull()
      const first = (await mediaId(page, name)).thumbnail

      await page.getByRole('button', { name: 'Générer la vignette depuis la page 1' }).click()
      await expect
        .poll(async () => (await mediaId(page, name))?.thumbnail, { timeout: 60_000 })
        .not.toBe(first)
    } finally {
      const created = await mediaId(page, name)
      if (created) await page.request.delete(`/api/media/${created.id}`, { headers: auth })
    }
  })
})
