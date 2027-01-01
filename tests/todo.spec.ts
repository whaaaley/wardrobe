// The to-do app in a real browser, as people use it: with the mouse, with keys alone, and by what a screen reader is told.
import { expect, type Page, test } from '@playwright/test'
import { pairs } from './sets.ts'

const row = (page: Page, title: string) => page.getByRole('row').filter({ hasText: title })
const add = async (page: Page, title: string): Promise<void> => {
  await page.getByRole('button', { name: 'New to-do' }).click()
  await page.getByRole('textbox', { name: 'To-do' }).fill(title)
  await page.getByRole('button', { name: 'Add', exact: true }).click()
  await expect(page.getByRole('dialog')).toHaveCount(0)
}

for (const pair of pairs) {
  for (const width of [360, 393, 1280]) {
    test.describe(`${pair} at ${width} px`, () => {
      test.use({ viewport: { width, height: 800 } })
      // Our window finds its place first, and then fades in.
      const picture = async (page: Page, name: string): Promise<void> => {
        await page.waitForFunction(() => document.getAnimations().every((one) => one.playState !== 'running') && [...document.querySelectorAll('[role=dialog], [role=alertdialog]')].every((one) => one.checkVisibility({ opacityProperty: true })))
        await page.screenshot({ path: `build/pictures/${pair}-${width}-${name}.png`, animations: 'disabled' })
      }

      test.beforeEach(async ({ page }) => {
        page.on('pageerror', (error) => { throw error })
        await page.goto(`/page/app.html#${pair}`)
        await expect(row(page, 'Water the plants')).toBeVisible()
      })
      // Nothing reaches over the side of the page.
      test.afterEach(async ({ page }) => expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true))

      test('a to-do is added, finished and deleted', async ({ page }) => {
        await expect(page.getByRole('heading', { name: 'To-dos' })).toBeVisible()
        await picture(page, 'list')
        await add(page, 'Buy milk')
        const milk = row(page, 'Buy milk')
        await milk.getByRole('switch', { name: 'Done' }).click()
        await expect(milk.getByRole('switch', { name: 'Done' })).toBeChecked()
        await milk.getByRole('button', { name: 'Delete' }).click()
        await expect(page.getByRole('heading', { name: 'Delete this to-do?' })).toBeVisible()
        await picture(page, 'question')
        await page.getByRole('button', { name: 'Delete', exact: true }).last().click()
        await expect(milk).toHaveCount(0)
        await expect(page.getByRole('dialog').or(page.getByRole('alertdialog'))).toHaveCount(0)
        await expect(row(page, 'Water the plants')).toBeVisible()
      })

      test('a form works with keys alone, and gives the focus back', async ({ page }) => {
        const opener = page.getByRole('button', { name: 'New to-do' })
        await opener.focus()
        await page.keyboard.press('Enter')
        const field = page.getByRole('textbox', { name: 'To-do' })
        await expect(field).toBeFocused()
        await page.keyboard.press('Enter')
        await expect(field).toHaveAccessibleDescription('This needs 1 to 200 characters.')
        await expect(field).toHaveAttribute('aria-invalid', 'true')
        await picture(page, 'form')
        await page.keyboard.type('Buy milk')
        // Somebody adds a word in the middle, and what they type stays where they type it.
        for (const _ of 'milk') await page.keyboard.press('ArrowLeft')
        await page.keyboard.type('oat ')
        await expect(field).toHaveValue('Buy oat milk')
        await page.keyboard.press('Escape')
        await expect(page.getByRole('dialog')).toHaveCount(0)
        await expect(opener).toBeFocused()
        // Where a set has a button in the corner, that one leaves too.
        await opener.click()
        const corner = page.getByRole('dialog').getByRole('button', { name: 'Close' })
        if (await corner.count() > 0) await corner.click()
        else await page.getByRole('button', { name: 'Cancel' }).click()
        await expect(page.getByRole('dialog')).toHaveCount(0)
      })

      test('a question takes the focus, and gives it back', async ({ page }) => {
        const opener = row(page, 'Buy bread').getByRole('button', { name: 'Delete' })
        await opener.focus()
        await page.keyboard.press('Enter')
        const question = page.getByRole('dialog').or(page.getByRole('alertdialog'))
        await expect(question.locator(':focus')).toHaveCount(1)
        await page.keyboard.press('Escape')
        await expect(question).toHaveCount(0)
        await expect(opener).toBeFocused()
      })

      test('a form is reached to its end on a short screen', async ({ page }) => {
        await page.setViewportSize({ width, height: 180 })
        await page.getByRole('button', { name: 'New to-do' }).click()
        const form = page.getByRole('dialog')
        await expect(form.getByRole('textbox', { name: 'To-do' })).toBeVisible()
        await expect(form.getByRole('textbox')).toHaveAttribute('id', /cosplay/)
        for (const reached of [form.getByRole('button', { name: 'Add' }), form.getByRole('heading')]) {
          await reached.scrollIntoViewIfNeeded()
          await expect(reached).toBeInViewport({ ratio: 1 })
        }
      })

      test('what is heard has its place before it is said', async ({ page }) => {
        const heard = page.locator('section').getByRole('status')
        await expect(heard).toHaveCount(1)
        await expect(heard).toBeEmpty()
        for (const title of ['Water the plants', 'Buy bread', 'Call the plumber']) {
          await row(page, title).getByRole('button', { name: 'Delete' }).click()
          await page.getByRole('button', { name: 'Delete', exact: true }).last().click()
          await expect(row(page, title)).toHaveCount(0)
        }
        await expect(heard).toHaveText('Nothing to do.')
        await expect(page.getByRole('table')).toHaveCount(0)
      })

      test('a refusal is said where it belongs', async ({ page }) => {
        await page.evaluate(() => (globalThis as unknown as { trouble: (procedure: string) => void }).trouble('finishTodo'))
        const plants = row(page, 'Water the plants')
        await plants.getByRole('switch', { name: 'Done' }).click()
        await expect(plants.getByRole('alert')).toContainText('We don’t know whether this worked.')
        await picture(page, 'row')
        await plants.getByRole('button', { name: 'Try again' }).click()
        await expect(plants.getByRole('alert')).toHaveCount(0)
        await expect(plants.getByRole('switch', { name: 'Done' })).toBeChecked()
      })
    })
  }
}
