// The page around the to-do app: what draws it changes, and the to-dos stay.
import { expect, test } from '@playwright/test'
import { hasOurs, pairs } from './sets.ts'

// What the two switches call a set and a framework.
const names: Readonly<Record<string, string>> = { viewport: 'Our components', shadcn: 'shadcn', bootstrap: 'Bootstrap', vue: 'Vue', react: 'React', svelte: 'Svelte' }

const titleOf = (pair: string): string => `Made with ${pair.split('-').map((word) => names[word]).reverse().join(' and ')}`

// Which framework and which set drew the app, by what each leaves on the page and not by what the page calls it.
const drawnBy = (): string => {
  const place = document.querySelector('#app')!
  const framework = Object.keys(place).some((key) => key.startsWith('__reactContainer')) ? 'react' : '__vue_app__' in place ? 'vue' : '__svelte' in globalThis ? 'svelte' : 'nobody'
  const set = document.querySelector('main .btn') ? 'bootstrap' : document.querySelector('main [data-slot=button]') ? 'shadcn' : 'viewport'
  return `${set}-${framework}`
}

for (const width of [360, 393, 1280]) {
  test(`the to-dos stay under each pair at ${width} px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 })
    await page.goto('/')
    const app = page.frameLocator('iframe')
    for (const pair of pairs) {
      const [set, framework] = pair.split('-').map((word) => names[word])
      const title = titleOf(pair)
      for (const name of [framework, set]) await page.getByRole('radio', { name }).check()
      await expect(page.locator('iframe')).toHaveAttribute('src', `page/app.html#${pair}`)
      // The one before stays until the next has come, and looking while it is replaced is an error.
      await expect(async () => expect(await app.locator(':root').evaluate(drawnBy)).toBe(pair)).toPass({ timeout: 10_000 })
      await app.getByRole('button', { name: 'New to-do' }).click()
      await app.getByRole('textbox', { name: 'To-do' }).fill(title)
      await app.getByRole('button', { name: 'Add', exact: true }).click()
      const made = app.getByRole('row').filter({ hasText: title })
      await expect(made).toBeVisible()
      // Every other one is finished, and that stays as well.
      if (pairs.indexOf(pair) % 2 === 0) await made.getByRole('switch', { name: 'Done' }).click()
      await expect(made.getByRole('switch', { name: 'Done' })).toBeChecked({ checked: pairs.indexOf(pair) % 2 === 0 })
      for (const [at, before] of pairs.slice(0, pairs.indexOf(pair)).entries()) {
        await expect(app.getByRole('row').filter({ hasText: titleOf(before) }).getByRole('switch', { name: 'Done' })).toBeChecked({ checked: at % 2 === 0 })
      }
    }
    await expect(app.getByRole('row')).toHaveCount(4 + pairs.length)
    // Our own components have glue for Vue alone, so the one pressed last brings the other along.
    for (const framework of hasOurs ? ['React', 'Svelte'] : []) {
      await page.getByRole('radio', { name: 'Our components' }).check()
      await expect(page.getByRole('radio', { name: 'Vue' })).toBeChecked()
      await page.getByRole('radio', { name: framework }).check()
      await expect(page.getByRole('radio', { name: 'shadcn' })).toBeChecked()
    }
    await expect(app.getByRole('row')).toHaveCount(4 + pairs.length)
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
    // The heading is one line, the app is there whole, and no line of the program runs out of its box.
    const linesOf = (one: Element): number => one.getBoundingClientRect().height / parseFloat(getComputedStyle(one).lineHeight)
    expect(await page.getByRole('heading', { level: 1 }).evaluate(linesOf)).toBeLessThan(1.5)
    await expect.poll(() => app.locator(':root').evaluate((root) => root.scrollHeight <= root.clientHeight)).toBe(true)
    expect(await page.locator('#program').evaluate((one) => one.scrollWidth <= one.clientWidth)).toBe(true)
    await page.screenshot({ path: `build/pictures/page-${width}.png`, fullPage: true })
  })
}
