import { expect, test } from '@playwright/test'

for (const width of [320, 360, 375, 390, 414, 480, 521, 768]) {
  test(`home fits a ${width}px viewport`, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 })
    await page.goto('/')
    await page.evaluate(() => document.fonts.ready)
    // The body clips overflow: also inspect the actual element bounds so a
    // cut-off control cannot pass the test just because it is hidden.
    const overflowing = await page.evaluate(() => {
      const viewport = document.documentElement.clientWidth
      const nodes = document.querySelectorAll(
        'main > section, main > section > .page-container, header > .page-container, footer > .page-container, main form, main form input:not([type="hidden"]):not([tabindex="-1"]), main form select, main form textarea, main form button, main article',
      )
      return Array.from(nodes)
        .filter((node) => !node.closest('#project-rail'))
        .flatMap((node) => {
          const rect = node.getBoundingClientRect()
          if (!rect.width || !rect.height) return []
          if (rect.left >= -1 && rect.right <= viewport + 1) return []
          return [{ element: node.id || node.tagName, left: rect.left, right: rect.right, viewport }]
        })
    })
    expect(overflowing).toEqual([])
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width)
  })
}
