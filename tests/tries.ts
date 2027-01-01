// Breaks the glue on purpose, one change at a time in a copy, and looks whether a test in the browser notices.
// scripts/tries runs it, and in parts, since one run may hold the MacBook for 20 minutes. 2/12 is the second of twelve. It names what each change was noticed by, and ends with 1 when one of them was not.
import { spawn } from 'node:child_process'
import { cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { preview } from 'vite'
import { hasOurs } from './sets.ts'

// What is wrong then, where, what stands there, and what takes its place.
type Try = readonly [string, string, string, string]
// What stands in a framework's folder is tried with each of its sets.
const tries: readonly Try[] = [
  ['nothing is drawn', 'react/draw.ts', 'root.render(createElement(Screen, { screen, tell }))', 'undefined'],
  ['something else stands there too', 'react/Screen.tsx', '<Page heading={heading}>', '<Page heading={heading}><p>Loading…</p>'],
  ['a text can’t be seen', 'react/Screen.tsx', "overflowWrap: 'anywhere',", "opacity: 0, overflowWrap: 'anywhere',"],
  ['a text has no color', 'vue/Screen.tsx', "overflowWrap: 'anywhere',", "color: 'transparent', overflowWrap: 'anywhere',"],
  ['another button stands there too', 'react/Screen.tsx', '{more && <Press button={more} tell={tell}/>}', '{more && <><Press button={more} tell={tell}/><button>Archive</button></>}'],
  ['it tells without anybody', 'react/draw.ts', 'root.render(createElement(Screen, { screen, tell }))', "{ root.render(createElement(Screen, { screen, tell })); if (screen.window) tell({ kind: 'close', id: screen.window.id }) }"],
  ['a button that rests can be pressed', 'react/Screen.tsx', 'if (!isBusy && !isSend) tell', 'if (!isSend) tell'],
  ['a window is sent while it is being sent', 'react/Screen.tsx', 'if (!button.isBusy) tell', 'tell'],
  ['a press is told twice', 'react/Screen.tsx', "if (!isBusy && !isSend) tell({ kind: 'press', id })", "if (!isBusy && !isSend) [1, 2].forEach(() => tell({ kind: 'press', id }))"],
  ['a switch tells the side it was on', 'react/Screen.tsx', 'isOn: next', 'isOn: !next'],
  ['what came of a row isn’t said', 'react/Screen.tsx', '<Told said={told} tell={tell}/>', ''],
  ['a list’s sentence isn’t said', 'react/Screen.tsx', '{says && <div', '{false && says && <div'],
  ['the way to try again is missing', 'react/Screen.tsx', '{again && ', '{false && again && '],
  ['there is no way to see more', 'react/Screen.tsx', '{more && ', '{false && more && '],
  ['the focus is lost when a window closes', 'react/opener.ts', 'opener.focus()', 'opener.blur()'],
  ['the first screen stays', 'vue/draw.ts', 'drawn.value = { screen, tell }', 'drawn.value ??= { screen, tell }'],
  ['the first way to tell stays', 'vue/draw.ts', 'drawn.value = { screen, tell }', 'drawn.value = { screen, tell: drawn.value?.tell ?? tell }'],
  ['something else stands there too', 'vue/Screen.tsx', '{[told(says, tell),', '{[<p>Loading…</p>, told(says, tell),'],
  ['it tells without anybody', 'vue/draw.ts', 'drawn.value = { screen, tell }', "drawn.value = { screen, tell }; if (screen.window) tell({ kind: 'close', id: screen.window.id })"],
  ['a button that rests can be pressed', 'vue/Screen.tsx', 'if (!isBusy && !isSend) tell', 'if (!isSend) tell'],
  ['a window is sent while it is being sent', 'vue/Screen.tsx', 'if (!button.isBusy) tell', 'tell'],
  ['a switch tells the side it was on', 'vue/Screen.tsx', 'isOn: next', 'isOn: !next'],
  ['what came of a row isn’t said', 'vue/Screen.tsx', '{told(says, tell)}</Stack> : shown', '</Stack> : shown'],
  ['a list’s sentence isn’t said', 'vue/Screen.tsx', '{says && <div', '{false && says && <div'],
  ['leaving a window isn’t told', 'vue/Screen.tsx', "onClose={() => tell({ kind: 'close', id })}", 'onClose={() => undefined}'],
  ['the focus is lost when a window closes', 'vue/opener.ts', 'opener.focus()', 'opener.blur()'],
  ['a switch loses the focus', 'react/Screen.tsx', 'at === place ?', 'at === place && told ?'],
  ['a switch loses the focus', 'vue/Screen.tsx', 'at === place ?', 'at === place && says ?'],
  ...[['react/Screen.tsx', '{thing.text}</p>', '</p>'], ['vue/Screen.tsx', '{thing.text}</p>', '</p>'], ['svelte/Screen.svelte', '{thing.text}</p>', '</p>']].map(([path, old, other]): Try => ['a text isn’t shown', path, old, other]),
  ...[['react/Screen.tsx', "<div role='status'>{thing.text}", '<div>{thing.text}'], ['vue/Screen.tsx', "<div key={at} role='status'>{thing.text}", '<div key={at}>{thing.text}'], ['svelte/Screen.svelte', '<div role="status">{thing.text}', '<div>{thing.text}']].map(([path, old, other]): Try => ['nobody hears that a thing can’t be had', path, old, other]),
  ...[['react/Screen.tsx', "'id' in thing ? thing.id : at}", "'id' in thing ? thing.id : thing.text}"], ['vue/Screen.tsx', "<div key={at} role='status'>", "<div key={thing.text} role='status'>"], ['svelte/Screen.svelte', "'id' in thing ? thing.id : at)", "'id' in thing ? thing.id : thing.text)"]].map(([path, old, other]): Try => ['another sentence gets another place', path, old, other]),
  ['a question leaves the focus behind it', 'shadcn/react/index.tsx', " onOpenAutoFocus={toCancel}", ''],
  ['a high window can’t be scrolled', 'shadcn/react/index.tsx', "'max-h-full overflow-y-auto'", "''"],
  ['a high window can’t be scrolled', 'shadcn/vue/index.tsx', "'max-h-full overflow-y-auto'", "''"],
  ['a question can’t be answered', 'viewport/vue/index.tsx', '{!props.hasBody && <form hidden id={form} onSubmit={send}/>}', ''],
  ['a question looks like a form', 'viewport/vue/index.tsx', "look === 'danger' ? '' : undefined", 'undefined'],
  ['nothing is drawn', 'svelte/draw.ts', 'return show', 'return () => undefined'],
  ['the first screen stays', 'svelte/Screen.svelte', 'drawn = { screen, tell }', 'drawn ??= { screen, tell }'],
  ['the first way to tell stays', 'svelte/Screen.svelte', 'drawn = { screen, tell }', 'drawn = { screen, tell: drawn?.tell ?? tell }'],
  ['something else stands there too', 'svelte/Screen.svelte', '<Page {heading}>', '<Page {heading}><p>Loading…</p>'],
  ['a text can’t be seen', 'svelte/Screen.svelte', 'overflow-wrap: anywhere;', 'opacity: 0; overflow-wrap: anywhere;'],
  ['it tells without anybody', 'svelte/Screen.svelte', 'drawn = { screen, tell }', "drawn = { screen, tell }; if (screen.window) tell({ kind: 'close', id: screen.window.id })"],
  ['a button that rests can be pressed', 'svelte/Screen.svelte', 'if (!isBusy && !isSend) tell', 'if (!isSend) tell'],
  ['a window is sent while it is being sent', 'svelte/Screen.svelte', 'if (!button.isBusy) tell', 'tell'],
  ['a switch tells the side it was on', 'svelte/Screen.svelte', 'isOn: next', 'isOn: !next'],
  ['what came of a row isn’t said', 'svelte/Screen.svelte', '{@render told(came)}', ''],
  ['a list’s sentence isn’t said', 'svelte/Screen.svelte', '{@render sentence(says)}', ''],
  ['the way to try again is missing', 'svelte/Screen.svelte', '{#if again}', '{#if false && again}'],
  ['there is no way to see more', 'svelte/Screen.svelte', '{#if more}', '{#if false && more}'],
  ['leaving a window isn’t told', 'svelte/Screen.svelte', "onClose={() => tell({ kind: 'close', id })}", 'onClose={() => undefined}'],
  ['a switch loses the focus', 'svelte/Screen.svelte', '{#if column === placeOf(cells)}', '{#if column === placeOf(cells) && came}'],
  ['the focus is lost when a window closes', 'svelte/opener.ts', 'opener.focus()', 'opener.blur()'],
  ['a high window can’t be scrolled', 'shadcn/svelte/Window.svelte', "'max-h-full overflow-y-auto'", "''"],
  ['a question leaves the focus behind it', 'shadcn/svelte/Window.svelte', ' onOpenAutoFocus={toCancel}', ''],
  ['a question looks like a form', 'shadcn/svelte/Window.svelte', '{#if isQuestion}', '{#if false}'],
  ['a question looks like a form', 'bootstrap/svelte/Window.svelte', 'role={isQuestion ?', 'role={false ?'],
  ...['shadcn/react/index.tsx', 'shadcn/vue/index.tsx', 'shadcn/svelte/Window.svelte'].map((path): Try => ['the corner button covers the heading', path, "'px-6 sm:pl-0'", "''"]),
  ...[['shadcn/react/index.tsx', 'children ? id :'], ['shadcn/vue/index.tsx', 'props.hasBody ? id :'], ['shadcn/svelte/Window.svelte', 'children ? id :'], ['bootstrap/react/index.tsx', 'isQuestion && children ?'], ['bootstrap/vue/index.tsx', 'props.isQuestion && props.hasBody ?'], ['bootstrap/svelte/Window.svelte', 'isQuestion && children ?'], ['viewport/vue/index.tsx', 'props.isQuestion) form']].map(([path, when]): Try => ['a question’s words aren’t tied to it', path, when, `false && ${when}`]),
  ...['shadcn', 'bootstrap'].map((set): Try => ['what is wrong isn’t said', `${set}/svelte/Field.svelte`, 'role="alert">{wrong}<', 'role="alert"><']),
  ...['shadcn/react', 'shadcn/vue', 'bootstrap/react', 'bootstrap/vue', 'viewport/vue'].map((pair): Try => ['what is wrong isn’t said', `${pair}/index.tsx`, pair.endsWith('vue') ? "role='alert'>{props.wrong}<" : "role='alert'>{wrong}<", "role='alert'><"]),
  ...['shadcn/react', 'bootstrap/react'].map((pair): Try => ['a question looks like a form', `${pair}/index.tsx`, pair.startsWith('shadcn') ? 'if (isQuestion) {' : 'role={isQuestion ?', pair.startsWith('shadcn') ? 'if (false) {' : 'role={false ?']),
  ...['shadcn/vue', 'bootstrap/vue'].map((pair): Try => ['a question looks like a form', `${pair}/index.tsx`, pair.startsWith('shadcn') ? 'props.isQuestion ? (' : 'role={props.isQuestion ?', pair.startsWith('shadcn') ? 'false ? (' : 'role={false ?']),
]

const [part, parts] = (process.argv[2] ?? '1/1').split('/').map(Number)
const mine = tries.filter(([, path], at) => at % parts === part - 1 && (hasOurs || !path.startsWith('viewport')))

type Ended = { status: number | null; said: string }
const run = (pages: string, ...words: string[]): Promise<Ended> => {
  const { promise, resolve: end } = Promise.withResolvers<Ended>()
  const made = spawn('pnpm', ['exec', ...words], { cwd: folder, timeout: 180_000, env: { ...process.env, PAGES: pages } })
  let said = ''
  for (const from of [made.stdout, made.stderr]) from.on('data', (part: Buffer) => { said += part })
  made.on('close', (status) => end({ status, said }))
  return promise
}

mkdirSync('build', { recursive: true })
const folder = mkdtempSync(resolve('build/tries-'))
for (const one of ['cosplay', 'vue', 'react', 'svelte', 'viewport', 'shadcn', 'bootstrap', 'page', 'tests', 'index.html', 'package.json', 'vite.config.ts', 'playwright.config.ts', 'pnpm-workspace.yaml']) cpSync(one, join(folder, one), { recursive: true })
for (const one of ['node_modules', 'components']) symlinkSync(resolve(one), join(folder, one))

const tested = async (...only: string[]): Promise<Ended> => {
  const built = await run('', 'vite', 'build')
  if (built.status !== 0) return { status: -1, said: built.said }
  const server = await preview({ root: folder, configFile: false, build: { outDir: 'build/page' }, preview: { port: 4500 + 100 * part } })
  const ended = await run(server.resolvedUrls!.local[0], 'playwright', 'test', 'promises', 'todo', '--workers=3', '--reporter=line', ...only)
  await server.close()
  return ended
}

// The pairs that a changed file belongs to.
const of = (path: string): string => {
  const [folder, framework] = path.split('/')
  return ['react', 'vue', 'svelte'].includes(folder) ? `-${folder}` : `${folder}-${framework}`
}

let missed = 0
const before = await tested()
if (before.status !== 0) {
  missed = 1
  console.log(`the tests fail before anything is changed: ${before.said.slice(-2000)}`)
}
for (const [what, path, old, other] of missed > 0 ? [] : mine) {
  const text = readFileSync(path, 'utf8')
  if (text.split(old).length !== 2) throw new Error(`${old} doesn’t stand exactly once in ${path}`)
  writeFileSync(join(folder, path), text.replace(old, () => other))
  const { status, said } = await tested('--grep', of(path))
  writeFileSync(join(folder, path), text)
  const by = [...new Set([...said.matchAll(/^ +\d+\) \S+ › (.*?) ?─*$/gm)].map(([, name]) => name))]
  if (by.length === 0) missed++
  console.log(by.length > 0 ? `noticed: ${what} (${path}). By "${by[0]}"${by.length > 1 ? ` and ${by.length - 1} more` : ''}` : `NOT NOTICED: ${what} (${path}). Ended with ${status}: ${status === 0 ? '' : said.slice(-500)}`)
}
rmSync(folder, { recursive: true, force: true })
console.log(missed === 0 ? 'every change was noticed' : `${missed} went unnoticed`)
process.exit(missed === 0 ? 0 : 1)
