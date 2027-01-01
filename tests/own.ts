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

const windowOf = (isQuestion: boolean, heading: string, says: string | null): Screen => ({
  ...listOf(null),
  window: {
    id: '1/w1', heading, isQuestion, says: says === null ? null : { text: says, again: null },
    fields: isQuestion ? [] : [{ id: '1/w1/0', label: 'Title', text: '', wrong: null }],
    button: { kind: 'button', id: '1/w1/send', label: 'Delete', isBusy: false }, cancel: { kind: 'button', id: '1/w1/cancel', label: 'Cancel', isBusy: false },
  },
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
  // A screen reader tells what changes in a place it knows, and may pass over a new one.
  'a sentence is heard when another takes its place': async (stage) => {
    const screen = (text: string): Screen => ({ ...listOf(null), things: [{ kind: 'text', text: 'Only you see this.' }, { kind: 'says', text }, { kind: 'button', id: '1/2', label: 'Back', isBusy: false }] })
    stage.draw(screen('Loading'), () => undefined)
    await settled()
    const before = document.querySelector('[role=status]')!
    stage.draw(screen('There is no such note.'), () => undefined)
    await settled()
    assert.deepEqual([before.isConnected, before.textContent], [true, 'There is no such note.'])
  },
  // The focus goes to a button, so what stands above it is only heard when it belongs to the window.
  'a question is heard together with what is said in it': async (stage) => {
    for (const says of ['Its notes go too.', null, 'Nobody knows whether it is gone.']) {
      stage.draw(windowOf(true, 'Delete this to-do?', says), () => undefined)
      await settled()
      const id = document.querySelector('[role=dialog], [role=alertdialog]')!.getAttribute('aria-describedby')
      assert.equal(id === null ? '' : document.getElementById(id)?.textContent.trim(), says ?? '')
    }
  },
  // Short words, so that a line goes as far as it can.
  'the button that closes a window covers none of its heading': async (stage) => {
    stage.draw(windowOf(false, 'I '.repeat(200).trim(), null), () => undefined)
    await settled()
    const window = document.querySelector('[role=dialog]')!
    for (const one of document.getAnimations()) one.finish()
    const close = [...window.querySelectorAll('button')].find((one) => (one.getAttribute('aria-label') ?? one.textContent)?.trim() === 'Close')!.getBoundingClientRect()
    const text = document.createRange()
    text.selectNodeContents(window.querySelector('h2')!)
    const covered = [...text.getClientRects()].filter((line) => line.right > close.left && line.left < close.right && line.bottom > close.top && line.top < close.bottom)
    assert.equal(covered.length, 0)
  },
}
