// The page around the to-do app: what draws it changes, and the to-dos stay.
import { expect, test } from '@playwright/test'
import { hasOurs } from './sets.ts'

for (const width of [360, 393, 1280]) {
  test(`the to-dos stay under each pair at ${width} px`, async ({ page }) => {
    test.skip(!hasOurs, 'it takes every set, and our own is private')
    await page.setViewportSize({ width, height: 900 })
    await page.goto('/')
    const app = page.frameLocator('iframe')
    const pairs = [['React', 'shadcn'], ['React', 'Bootstrap'], ['Vue', 'Bootstrap'], ['Vue', 'shadcn'], ['Vue', 'Our components']]
    for (const [framework, set] of pairs) {
      const title = `Made with ${framework} and ${set}`
      for (const name of [framework, set]) await page.getByRole('radio', { name }).check()
      await app.getByRole('button', { name: 'New to-do' }).click()
      await app.getByRole('textbox', { name: 'To-do' }).fill(title)
      await app.getByRole('button', { name: 'Add', exact: true }).click()
      await expect(app.getByRole('row').filter({ hasText: title })).toBeVisible()
    }
    await expect(app.getByRole('row')).toHaveCount(9)
    // Our own components have no glue for React, so the one pressed last brings the other along.
    await page.getByRole('radio', { name: 'React' }).check()
    await expect(page.getByRole('radio', { name: 'shadcn' })).toBeChecked()
    await page.getByRole('radio', { name: 'Our components' }).check()
    await expect(page.getByRole('radio', { name: 'Vue' })).toBeChecked()
    await expect(app.getByRole('row')).toHaveCount(9)
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
    await page.screenshot({ path: `build/pictures/page-${width}.png`, fullPage: true })
  })
}
