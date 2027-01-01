// What people need from any glue that draws, besides the promises in cosplay.
import assert from 'node:assert/strict'
import type { Screen } from '../cosplay/engine/hooks/interface.ts'
import type { Stage } from '../cosplay/engine/tests/promises.ts'

const listOf = (says: string | null): Screen => ({
  heading: 'To-dos',
  says: null,
  things: [{
    kind: 'list', id: '1/0', says: null, columns: ['Done'], more: null,
    rows: [{ id: '1/0/a', says: says === null ? null : { text: says, again: null }, cells: [{ kind: 'switch', id: '1/0/a/0', label: 'Done', isOn: false, isBusy: false }] }],
  }],
  window: null,
})

const settled = (): Promise<unknown> => new Promise((done) => setTimeout(done, 50))

export const own: Record<string, (stage: Stage) => Promise<void>> = {
  'a switch keeps the focus when something is said about its row': async (stage) => {
    stage.draw(listOf(null), () => undefined)
    await settled()
    const before = document.querySelector<HTMLElement>('[role=switch]')!
    before.focus()
    stage.draw(listOf('Nobody knows.'), () => undefined)
    await settled()
    assert.equal(document.querySelector('[role=alert]')?.textContent, 'Nobody knows.')
    assert.equal(document.activeElement === before, true)
  },
}
