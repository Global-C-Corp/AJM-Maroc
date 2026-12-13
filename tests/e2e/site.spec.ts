import { expect, test } from '@playwright/test'

test.describe('langue et direction', () => {
  for (const [path, lang, dir] of [
    ['/', 'fr', 'ltr'],
    ['/en', 'en', 'ltr'],
    ['/ar', 'ar', 'rtl'],
    ['/he', 'he', 'rtl'],
  ] as const) {
    test(`${path} → lang=${lang} dir=${dir}`, async ({ page }) => {
      await page.goto(path)
      await expect(page.locator('html')).toHaveAttribute('lang', lang)
      await expect(page.locator('html')).toHaveAttribute('dir', dir)
      await expect(page.locator('h1')).toHaveCount(1)
    })
  }

  test('/fr redirige vers /', async ({ page }) => {
    const response = await page.goto('/fr')
    expect(new URL(page.url()).pathname).toBe('/')
    expect(response?.status()).toBe(200)
  })
})

test('lien d’évitement : premier élément focusable, mène au contenu', async ({
  page,
  isMobile,
}) => {
  test.skip(isMobile, 'clavier physique')
  await page.goto('/')
  await page.keyboard.press('Tab')
  const skip = page.getByRole('link', { name: 'Aller au contenu' })
  await expect(skip).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(page.locator('#contenu')).toBeFocused()
})

test('sélecteur de langue au clavier', async ({ page, isMobile }) => {
  test.skip(isMobile, 'clavier physique')
  await page.goto('/actualites/')
  const trigger = page.getByRole('button', { name: /Choisir la langue/ })
  await trigger.focus()
  await page.keyboard.press('Enter')
  await expect(page.getByRole('link', { name: 'English disponible' })).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(trigger).toBeFocused()
})

test('menu mobile : ouverture, Échap, retour du focus', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'mobile uniquement')
  await page.goto('/')
  const open = page.getByRole('button', { name: 'Ouvrir le menu' })
  await open.click()
  const menu = page.getByRole('navigation', { name: 'Navigation principale' })
  await expect(menu.getByRole('link', { name: 'Actualités' })).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(menu).toBeHidden()
  await expect(open).toBeFocused()
})

test('archive : filtre projet (aria-current, noindex) et 404 projet inconnu', async ({ page }) => {
  await page.goto('/actualites/?projet=jewish-days')
  const filter = page.getByRole('navigation', { name: 'Filtrer par projet' })
  await expect(filter.getByRole('link', { name: /^Jewish Days/ })).toHaveAttribute(
    'aria-current',
    'page',
  )
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/)
  await expect(page.locator('link[rel="alternate"][hreflang]')).toHaveCount(0)
  const response = await page.goto('/actualites/?projet=inconnu')
  expect(response?.status()).toBe(404)
  const internal = await page.goto('/actualites/filtre/jewish-days/')
  expect(internal?.status()).toBe(404)
})

test('archive : pagination explorable (vraies routes, index, canonical propre)', async ({
  page,
}) => {
  await page.goto('/actualites/')
  const pagination = page.getByRole('navigation', { name: 'Pagination' })
  test.skip((await pagination.count()) === 0, 'pas assez de publications dans les données')
  await pagination.getByRole('link', { name: 'Page suivante' }).click()
  await page.waitForURL(/\/actualites\/page\/2\/$/)
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /index, follow/)
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
    'href',
    /\/actualites\/page\/2\/$/,
  )
  await expect(pagination.locator('[aria-current="page"]')).toContainText('2')
  // Anciennes URL et bornes.
  await page.goto('/actualites/?page=2')
  expect(new URL(page.url()).pathname).toBe('/actualites/page/2/')
  await page.goto('/actualites/page/1/')
  expect(new URL(page.url()).pathname).toBe('/actualites/')
  const tooFar = await page.goto('/actualites/page/99/')
  expect(tooFar?.status()).toBe(404)
})

test('barre finale : redirection 308 vers l’URL avec barre', async ({ page }) => {
  const response = await page.goto('/actualites')
  expect(new URL(page.url()).pathname).toBe('/actualites/')
  expect(response?.status()).toBe(200)
})

test('article : galerie accessible (clavier, flèches, Échap)', async ({ page, isMobile }) => {
  test.skip(isMobile, 'clavier physique')
  await page.goto('/actualites')
  await page.locator('#liste a[href*="/actualites/"]').first().click()
  await page.waitForURL(/\/actualites\/[a-z0-9-]+\/$/)
  await expect(page.locator('h1')).toBeVisible()
  const thumb = page.getByRole('link', { name: /Agrandir l’image 1/ }).first()
  test.skip((await thumb.count()) === 0, 'aucune galerie dans les données')
  await thumb.focus()
  await page.keyboard.press('Enter')
  const dialog = page.getByRole('dialog')
  await expect(dialog).toContainText(/Image 1 sur/)
  await page.keyboard.press('ArrowRight')
  await expect(dialog).toContainText(/Image 2 sur/)
  await page.keyboard.press('Escape')
  await expect(dialog).toBeHidden()
  await expect(thumb).toBeFocused()
})

test('RTL : la galerie inverse les flèches', async ({ page, isMobile }) => {
  test.skip(isMobile, 'clavier physique')
  await page.goto('/ar/actualites')
  await page.locator('#liste a[href*="/actualites/"]').first().click()
  await page.waitForURL(/\/actualites\/[a-z0-9-]+\/$/)
  await expect(page.locator('h1')).toBeVisible()
  const thumb = page.locator('a[href*="/api/media/file/"]').first()
  test.skip((await thumb.count()) === 0, 'aucune galerie dans les données')
  await thumb.focus()
  await page.keyboard.press('Enter')
  const dialog = page.getByRole('dialog')
  const before = await dialog.locator('h2').textContent()
  await page.keyboard.press('ArrowLeft')
  await expect(dialog.locator('h2')).not.toHaveText(before ?? '')
})

test('thème clair uniquement, même si le système est en sombre', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark' })
  await page.goto('/')
  const bg = await page.evaluate(() => getComputedStyle(document.body).backgroundColor)
  expect(bg).toBe('rgb(255, 255, 255)')
  await expect(page.locator('meta[name="color-scheme"]')).toHaveAttribute('content', 'light')
})

test('page inconnue → 404 localisée', async ({ page }) => {
  const response = await page.goto('/en/inconnue')
  expect(response?.status()).toBe(404)
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Page not found')
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/)
})
