// Reads what a set drew, and presses what stands there, by what is seen and by the roles that a screen reader gets.
// It knows no set. What the promises of cosplay ask is asked of each of them in the same words.
import type { Stage } from '../cosplay/engine/tests/promises.ts'

const stands = (one: Element, isSeen = true): boolean => one.checkVisibility({ opacityProperty: isSeen, visibilityProperty: true })
const all = (from: ParentNode, what: string): HTMLElement[] => [...from.querySelectorAll<HTMLElement>(what)].filter((one) => stands(one))

// Text that a person can see takes up room and has a color. What only a screen reader gets is found with `isSeen` false.
const textsIn = (place: Node | null | undefined, isSeen = true): Text[] => {
  if (place == null) return []
  const walker = document.createTreeWalker(place, NodeFilter.SHOW_TEXT)
  const found: Text[] = []
  while (walker.nextNode()) found.push(walker.currentNode as Text)
  return found.filter((one) => {
    if (one.data.trim() === '' || !stands(one.parentElement!, isSeen)) return false
    const range = document.createRange()
    range.selectNodeContents(one)
    const { width, height } = range.getBoundingClientRect()
    return !isSeen || width > 1 && height > 1 && !/^(rgba\(.*, 0\)|.* \/ 0\))$/.test(getComputedStyle(one.parentElement!).color)
  })
}
const textOf = (place: Node | null | undefined, isSeen = true): string => textsIn(place, isSeen).map((one) => one.data).join('').trim()
const nameOf = (one: Element): string => one.getAttribute('aria-label') ?? textOf(one, false)
const isBusy = (one: Element): boolean => one.matches(':disabled, [aria-disabled=true]')
// A switch stands below the heading of its column, and a button has to show its name.
const called = (one: Element): string => `${one.matches('[role=switch]') ? nameOf(one) : textOf(one)}${isBusy(one) ? ' (busy)' : ''}`

const SAID = '[role=alert], [role=status]'
const DIALOG = '[role=dialog], [role=alertdialog]'
// A sentence, and the button that stands with it.
const saidIn = (places: HTMLElement[]): string[] => places.flatMap((one) => [textsIn(one).filter((part) => !part.parentElement!.closest('button')).map((part) => part.data.trim()).join(' '), ...all(one, 'button').map(called)])
// Not what stands in a list, in a row or in a window.
const ownOf = (place: HTMLElement, what: string): HTMLElement[] => all(place, what).filter((one) => one.parentElement!.closest(`main, section, tr, ${DIALOG}`) === place)

// All that stands in a cell, but not what is said about its row.
const cellOf = (cell: HTMLElement): string => {
  const texts = textsIn(cell).filter((one) => !one.parentElement!.closest(`${SAID}, button, [role=switch]`)).map((one) => one.data.trim())
  const pressed = all(cell, 'button, [role=switch]').filter((one) => !one.closest(SAID)).map((one) => one.matches('[role=switch]') ? `${called(one)}: ${one.getAttribute('aria-checked') === 'true' ? 'on' : 'off'}` : called(one))
  return [...texts, ...pressed].join(' ')
}

// What is wrong with a field is told by the field itself.
const isOfField = (one: Element): boolean => [...document.querySelectorAll('input')].some((input) => document.getElementById(input.getAttribute('aria-describedby') ?? '')?.contains(one))
// What a screen can say stands in one of these. Any other text is the glue's own, and no screen asked for it.
const READ = ['h1', 'p', 'button', 'section th', 'section td', SAID].map((one) => `main :is(${one})`).join(', ')
const READ_OVER = ['h2', 'button', SAID].map((one) => `:is(${DIALOG}) :is(${one})`).join(', ')
const isRead = (one: Element): boolean => one.closest(`${READ}, ${READ_OVER}`) !== null || isOfField(one) || one.closest('label')?.control != null
const strays = (): string[] => [
  ...textsIn(document.body, false).filter((one) => !isRead(one.parentElement!)).map((one) => one.data.trim()),
  // No screen asks for any other control than a button, a switch in a row and a field in a window.
  ...all(document, `a, select, textarea, [role=switch]:not(td *), input:not([role=switch], :is(${DIALOG}) *)`).map((one) => one.outerHTML),
]

const listOf = (section: HTMLElement): unknown => ({
  columns: all(section, 'thead th').map((one) => textOf(one)),
  says: saidIn(ownOf(section, SAID)),
  rows: all(section, 'tbody tr').map((row) => ({ cells: all(row, 'td').map(cellOf), says: saidIn(all(row, SAID)) })),
  more: ownOf(section, 'button').filter((one) => !one.closest(SAID)).map(called).join(' ') || null,
})

const thingOf = (one: HTMLElement): unknown => {
  if (one.role === 'status') return { says: textOf(one) }
  if (one.localName === 'p') return { text: textOf(one) }
  return one.localName === 'section' ? listOf(one) : called(one)
}

const fieldOf = (input: HTMLInputElement): unknown => ({
  label: textOf(input.labels?.[0]),
  text: input.value,
  wrong: input.getAttribute('aria-invalid') === 'true' ? textOf(document.getElementById(input.getAttribute('aria-describedby') ?? '')) : null,
})

// Our own components call every window a dialog, so the button that answers a question is marked there.
// A corner button that closes the window stands for leaving it, and the main button comes before the one that cancels, wherever each set puts them.
const windowOf = (window: HTMLElement): unknown => ({
  heading: all(window, 'h2').map((one) => textOf(one)).join(' '),
  isQuestion: window.matches('[role=alertdialog], :has([data-question])'),
  fields: all(window, 'input').map((input) => fieldOf(input as HTMLInputElement)),
  buttons: all(window, 'button').filter((one) => !one.closest(SAID) && nameOf(one) !== 'Close').map(called).sort((a, b) => Number(a === 'Cancel') - Number(b === 'Cancel')),
  says: saidIn(all(window, SAID).filter((one) => textOf(one) !== '' && !isOfField(one))),
})

// A window may find its place before it is shown, and what fades in is read as it ends. One that never shows is read as missing.
const ready = async (): Promise<void> => {
  const isHidden = (): boolean => [...document.querySelectorAll(DIALOG)].some((one) => !stands(one))
  for (const end = performance.now() + 1000; isHidden() && performance.now() < end;) await new Promise(requestAnimationFrame)
  for (const one of document.getAnimations()) if (one.effect?.getComputedTiming().endTime !== Infinity) one.finish()
}

export const stageOf = (draw: Stage['draw'], escape: () => Promise<void>): Stage => {
  const window = (): HTMLElement | undefined => all(document, DIALOG).at(-1)
  const named = (what: string, label: string): HTMLElement => {
    const found = all(window() ?? document, what).filter((one) => nameOf(one) === label)
    if (found.length !== 1) throw new Error(`${found.length} of ${what} are called ${label}`)
    return found[0]
  }
  return {
    draw,
    seen: async () => {
      await ready()
      const main = all(document, 'main')[0]
      const open = window()
      const extra = strays()
      if (extra.length > 0) throw new Error(`no screen says ${extra.join(' | ')}`)
      return {
        heading: all(main, 'h1').map((one) => textOf(one)).join(' '),
        // What came of a press is an alert. A thing that isn't there yet, or can't be had, says so as a status.
        says: saidIn(ownOf(main, '[role=alert]')),
        things: [...ownOf(main, 'button, p').filter((one) => !one.closest(SAID)), ...ownOf(main, '[role=status]'), ...all(main, 'section')]
          .sort((a, b) => a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1)
          .map(thingOf),
        window: open ? windowOf(open) : null,
      }
    },
    press: async (label) => {
      await ready()
      named('button', label).click()
    },
    turn: async (label) => {
      await ready()
      named('[role=switch]', label).click()
    },
    type: async (label, text) => {
      await ready()
      const input = all(document, 'input').find((one) => textOf((one as HTMLInputElement).labels?.[0]) === label) as HTMLInputElement
      // As a browser does it: the field holds the text first, and then tells of it. A framework that watches the property must not hear of it earlier.
      Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!.call(input, text)
      input.dispatchEvent(new InputEvent('input', { bubbles: true, data: text }))
    },
    // Only a real key reaches what the browser itself does with Escape.
    leave: () => escape(),
  }
}
