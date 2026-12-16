import { expect, test } from '@playwright/test'

test('partners: four category descriptions and accessible two-row marquee', async ({
  page,
  isMobile,
}) => {
  await page.goto('/')
  const section = page.locator('#partenaires')
  test.skip((await section.count()) === 0, 'aucun partenaire dans les données')
  await expect(section.getByRole('heading', { name: 'Institutions publiques' })).toBeVisible()
  await expect(
    section.getByText('Ministères et organismes qui soutiennent nos actions.'),
  ).toBeVisible()
  await expect(section.getByRole('heading', { name: 'Autres partenaires' })).toHaveCount(0)
  const originals = section.locator('[data-partner-list] > li')
  expect(await originals.count()).toBeGreaterThan(0)
  const links = section.locator('[data-partner-list] a')
  if (await links.count()) await expect(links.first()).toHaveAttribute('target', '_blank')
  const copies = section.locator('[data-partner-copy] a')
  for (const link of await copies.all()) await expect(link).toHaveAttribute('tabindex', '-1')
  if (!isMobile) {
    await expect(section.getByRole('button', { name: 'Partenaires suivants' })).toBeVisible()
    const pause = section.getByRole('button', { name: 'Mettre le défilement en pause' })
    await pause.click()
    await expect(section.getByRole('button', { name: 'Reprendre le défilement' })).toHaveAttribute(
      'aria-pressed',
      'true',
    )
  }
})

test('partners: reduced motion uses native scrolling without duplicates', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')
  const section = page.locator('#partenaires')
  test.skip((await section.count()) === 0, 'aucun partenaire dans les données')
  await expect(section.getByRole('button', { name: 'Mettre le défilement en pause' })).toBeHidden()
  for (const copy of await section.locator('[data-partner-copy]').all())
    await expect(copy).toBeHidden()
})

test('partner rail stops moving outside the viewport and resumes when visible', async ({
  page,
  isMobile,
}) => {
  test.skip(isMobile, 'autoplay desktop uniquement')
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.goto('/')
  const rail = page.locator('[data-partner-rail]').first()
  test.skip((await rail.count()) === 0, 'aucun partenaire')
  const offset = () => rail.evaluate((el) => el.scrollLeft)
  await rail.scrollIntoViewIfNeeded()
  await page.mouse.move(0, 0)
  const list = rail.locator('[data-partner-list]')
  test.skip(
    await list.evaluate(
      (el) => el.scrollWidth <= (el.closest('[data-partner-rail]')?.clientWidth ?? 0),
    ),
    'liste trop courte',
  )
  const start = await offset()
  await expect.poll(offset).not.toBe(start)
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }))
  await expect
    .poll(() => rail.evaluate((el) => el.getBoundingClientRect().top >= window.innerHeight))
    .toBe(true)
  const stable = await rail.evaluate(async (el) => {
    // Laisser passer la notification IntersectionObserver puis mesurer sur 300 ms.
    await new Promise<void>((resolve) =>
      requestAnimationFrame(() => requestAnimationFrame(() => resolve())),
    )
    const before = el.scrollLeft
    await new Promise((resolve) => setTimeout(resolve, 300))
    return Math.abs(el.scrollLeft - before) < 1
  })
  expect(stable).toBe(true)
  await rail.scrollIntoViewIfNeeded()
  const resumed = await offset()
  await expect.poll(offset).not.toBe(resumed)
})
