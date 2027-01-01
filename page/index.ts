// The page around the to-do app. It holds the to-dos, so they stay when something else draws them.
import program from '../cosplay/docs/examples/todo/todos.cos?raw'
import { pairs } from './pairs.ts'
import { shared } from './shared.ts'

const frameworks = [['vue', 'Vue'], ['react', 'React'], ['svelte', 'Svelte']] as const
const sets = [['viewport', 'Our components'], ['shadcn', 'shadcn'], ['bootstrap', 'Bootstrap']] as const
Object.assign(globalThis, { shared: shared() })

const frame = document.querySelector<HTMLIFrameElement>('#app')!
document.querySelector('#program')!.textContent = program
// The app is there whole, however long the list gets. The frame adds 1 pixel of border on each side.
frame.addEventListener('load', () => {
  new ResizeObserver(([app]) => frame.style.setProperty('--app-height', `${Math.ceil(app.contentRect.height)}px`)).observe(frame.contentDocument!.querySelector('#app')!)
})

const framework = radios('framework', frameworks)
const set = radios('set', sets.filter(([name]) => pairs.has(`${name}-vue`)))

function radios(name: string, choices: readonly (readonly [string, string])[]): HTMLInputElement[] {
  return choices.map(([value, label]) => {
    const [choice, input] = [document.createElement('label'), document.createElement('input')]
    Object.assign(input, { type: 'radio', name, value })
    input.addEventListener('change', () => show(input))
    choice.append(input, label)
    document.querySelector(`#${name}`)!.append(choice)
    return input
  })
}

// Our own components are made with Vue alone. Where a choice has no glue together with the other one, the other one follows it.
function show(newest: HTMLInputElement): void {
  const other = newest.name === 'set' ? framework : set
  const pairOf = (one: HTMLInputElement): string => newest.name === 'set' ? `${newest.value}-${one.value}` : `${one.value}-${newest.value}`
  const fits = other.filter((one) => pairs.has(pairOf(one)))
  const next = fits.find((one) => one.checked) ?? fits[0]
  next.checked = true
  frame.src = `page/app.html#${pairOf(next)}`
}

framework[0].checked = true
set[0].checked = true
show(set[0])
