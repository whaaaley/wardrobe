import { expect, test } from '@playwright/test'
import { draws } from '../cosplay/engine/tests/promises.ts'
import { own } from './own.ts'
import type { Tries } from './promises.ts'
import { pairs } from './sets.ts'

declare const tries: Tries

for (const pair of pairs) {
  test.describe(pair, () => {
    for (const name of Object.keys({ ...draws, ...own })) {
      test(name, async ({ page }) => {
        const wrong: string[] = []
        page.on('console', (one) => { if (one.type() === 'error' || one.type() === 'warning') wrong.push(one.text()) })
        page.on('pageerror', (one) => wrong.push(String(one)))
        await page.exposeFunction('pressEscape', () => page.keyboard.press('Escape'))
        await page.goto(`/tests/promises.html#${pair}`)
        await page.waitForFunction(() => 'tries' in globalThis)
        await page.evaluate((one) => tries.hold(one), name)
        expect(wrong).toEqual([])
      })
    }
  })
}
