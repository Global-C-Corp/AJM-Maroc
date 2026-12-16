import AxeBuilder from '@axe-core/playwright'
import { expect, type Page, test } from '@playwright/test'

/**
 * Pages projet (D-06) : rendu, maillage, SEO, accessibilité, responsive, RTL.
 * Données : seed local (Jewish Days rédigé, traductions non relues, validations AJM en attente).
 */

const PROJECT = '/projets/jewish-days/'

async function jsonLdTypes(page: Page): Promise<string[]> {
  const blocks = await page.locator('script[type="application/ld+json"]').allTextContents()
  return blocks.flatMap((text) =>
    (JSON.parse(text)['@graph'] as Array<{ '@type': string }>).map((node) => node['@type']),
  )
}

async function expectNoAxeViolations(page: Page) {
  const results = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
    .analyze()
  const summary = results.violations.map(
    (v) => `${v.id} (${v.impact}): ${v.nodes.map((n) => n.target.join(' ')).join(' | ')}`,
  )
  expect(summary).toEqual([])
}

test('index /projets/ : grille, liens vers les pages, état courant du menu', async ({
  page,
  isMobile,
}) => {
  const response = await page.goto('/projets/')
  expect(response?.status()).toBe(200)
  await expect(page.locator('h1')).toHaveText('Les projets d’AJM')
  await expect(page.getByRole('link', { name: 'Jewish Days' })).toHaveAttribute('href', PROJECT)
  if (!isMobile) {
    const nav = page.getByRole('navigation', { name: 'Navigation principale' })
    await expect(nav.getByRole('link', { name: 'Projets' })).toHaveAttribute('aria-current', 'page')
  }
  expect(await jsonLdTypes(page)).toEqual(
    expect.arrayContaining(['CollectionPage', 'BreadcrumbList', 'ItemList']),
  )
})

test('page projet : blocs, ancres, sources sûres, JSON-LD', async ({ page }) => {
  const response = await page.goto(PROJECT)
  expect(response?.status()).toBe(200)
  await expect(page.locator('h1')).toHaveText('Jewish Days')
  await expect(page.locator('#definition')).toBeVisible()
  for (const id of ['editions', 'presse', 'participer']) {
    await expect(page.locator(`#${id}`)).toHaveCount(1)
  }
  await expect(page.getByRole('heading', { name: 'Sources et références' })).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Chiffres clés' })).toBeVisible()

  // Liens externes : nouvel onglet avec noopener.
  const external = page.locator('main a[target="_blank"]')
  for (const rel of await external.evaluateAll((links) =>
    links.map((a) => (a as HTMLAnchorElement).rel),
  )) {
    expect(rel).toContain('noopener')
  }
  // Aucun identifiant en double (encadrés rendus deux fois : colonne + flux mobile).
  const ids = await page.locator('[id]').evaluateAll((nodes) => nodes.map((n) => n.id))
  expect(ids.filter((id, i) => ids.indexOf(id) !== i)).toEqual([])

  expect(await jsonLdTypes(page)).toEqual(
    expect.arrayContaining(['WebPage', 'EventSeries', 'BreadcrumbList']),
  )
  // Grille de complétude non satisfaite (validations AJM) : noindex, sans hreflang.
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/)
  await expect(page.locator('link[rel="alternate"][hreflang]')).toHaveCount(0)
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
    'href',
    /\/projets\/jewish-days\/$/,
  )
})

test('page projet : le CTA pré-remplit le formulaire de contact (D15)', async ({ page }) => {
  await page.goto(PROJECT)
  await page.locator('#participer').getByRole('link', { name: 'Proposer un partenariat' }).click()
  await expect(page).toHaveURL(/\/\?sujet=partnership&projet=jewish-days#contact$/)
  const contact = page.locator('#contact')
  if ((await contact.getAttribute('data-contact-mode')) === 'form') {
    await expect(page.locator('#contact-subject')).toHaveValue('partnership')
    await expect(page.locator('#contact-message')).toHaveValue(/^Projet : Jewish Days/)
  } else {
    await expect(contact).toHaveAttribute('data-contact-mode', 'direct')
    await expect(contact.locator('form')).toHaveCount(0)
    await expect(contact.locator('a[href^="mailto:"]').first()).toBeVisible()
  }
})

test('langue non relue ou projet inconnu → 404', async ({ page }) => {
  expect((await page.goto('/en/projects/jewish-days/'))?.status()).toBe(404)
  expect((await page.goto('/projets/inconnu/'))?.status()).toBe(404)
  expect((await page.goto('/en/projets/'))?.status()).toBe(404)
})

test('maillage : carte d’accueil et fil d’Ariane de l’article', async ({ page }) => {
  await page.goto('/')
  await expect(page.locator(`#projets a[href="${PROJECT}"]`)).toHaveCount(1)
  await page.goto('/actualites/?projet=jewish-days')
  await expect(page.getByRole('link', { name: 'Voir la page du projet' })).toHaveAttribute(
    'href',
    PROJECT,
  )
})

test('accessibilité (axe) : index et page projet', async ({ page }) => {
  await page.goto('/projets/')
  await expectNoAxeViolations(page)
  await page.goto(PROJECT)
  await expectNoAxeViolations(page)
})

test('aucun défilement horizontal de 320 à 1440 px', async ({ page, isMobile }) => {
  test.skip(isMobile, 'largeurs pilotées explicitement')
  for (const width of [320, 375, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 900 })
    for (const path of ['/projets/', PROJECT]) {
      await page.goto(path)
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      )
      expect(overflow, `${path} @ ${width}px`).toBeLessThanOrEqual(0)
    }
  }
})

test('RTL : index hébreu en dir=rtl, sans défilement horizontal', async ({ page }) => {
  const response = await page.goto('/he/projets/')
  expect(response?.status()).toBe(200)
  await expect(page.locator('html')).toHaveAttribute('dir', 'rtl')
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  )
  expect(overflow).toBeLessThanOrEqual(0)
})

test('mouvement réduit : pas d’animation de survol sur les cartes', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/projets/')
  const duration = await page
    .locator('#contenu ul li article > div')
    .first()
    .evaluate((el) => getComputedStyle(el).transitionDuration)
  expect(['0s', '1e-05s', '0.00001s']).toContain(duration)
})
