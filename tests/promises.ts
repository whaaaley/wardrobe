// The promises of the hook draw, tried in a real browser on the glue that the address names.
import { draws } from '../cosplay/engine/tests/promises.ts'
import { chosen } from '../page/pairs.ts'
import { own } from './own.ts'
import { stageOf } from './stage.ts'

export type Tries = Readonly<{ hold: (name: string) => Promise<void> }>

// The test presses it on the keyboard of the browser.
declare const pressEscape: () => Promise<void>

const { draw } = await chosen()
const all = { ...draws, ...own }
const tries: Tries = {
  hold: (name) => all[name](stageOf(draw(document.querySelector('#app')!), pressEscape)),
}
Object.assign(globalThis, { tries })
