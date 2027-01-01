<h1 align="center">wardrobe</h1>

<p align="center">
  <a href="https://github.com/whaaaley/wardrobe/actions/workflows/check.yaml"><img src="https://github.com/whaaaley/wardrobe/actions/workflows/check.yaml/badge.svg?branch=main" alt="Check"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/MIT-blue" alt="License: MIT"></a>
</p>

**What a program can wear.**

Wardrobe is the glue for [cosplay](https://github.com/whaaaley/cosplay), a small language for front ends. Cosplay's engine says what it wants through hooks, and each folder here does it with one tool, such as a framework, a set of components or a way to call the back end.

It does for cosplay what [backstory](https://github.com/whaaaley/backstory) does for [roleplay](https://github.com/whaaaley/roleplay).

**It is early.** Vue, React and Svelte draw the to-do app in the browser, each with shadcn and with Bootstrap, and Vue with our own components too. Loading and sending still go to a back end in memory.

## Background

Frameworks and component libraries keep changing, and an app shouldn't have to. So a program in cosplay names no tool in its screens, and what ties it to one stands here.
When a tool changes, only its folder here follows.

## Usage

Get the repository together with cosplay, which it holds at one commit:

```sh
git clone --recurse-submodules https://github.com/whaaaley/wardrobe
```

### Start an app

Build the program with `cosplay build`, and hand the hooks to cosplay's engine. The line that imports `draw` is the only one that knows a framework or a set of components:

```ts
import { start } from '../cosplay/engine/hooks/drive.ts'
import { draw } from '../shadcn/react/index.tsx' // or any other folder below

const app = start(engine, file, { draw: draw(document.querySelector('#app')!), load, act, go }, login)
```

| Components | React | Vue | Svelte |
| --- | --- | --- | --- |
| shadcn | `shadcn/react/index.tsx` | `shadcn/vue/index.tsx` | `shadcn/svelte/index.ts` |
| Bootstrap | `bootstrap/react/index.tsx` | `bootstrap/vue/index.tsx` | `bootstrap/svelte/index.ts` |
| Our own, private | | `viewport/vue/index.tsx` | |

An app imports one of them, so what it ships holds that framework alone. The program stays as it is. What your app's `vite.config.ts` needs, and [ours](vite.config.ts) has it all:

- React: `@vitejs/plugin-react`
- Vue: `@vitejs/plugin-vue` and `@vitejs/plugin-vue-jsx`
- Svelte: `@sveltejs/vite-plugin-svelte`, which compiles the glue when your app is built
- shadcn and our own components: `@tailwindcss/vite` too. Bootstrap needs no more

`draw` takes the element to draw in, which has to be empty and stays the glue's own. [`page/app.ts`](page/app.ts) starts the to-do app this way.

### Look at it

```sh
pnpm install
scripts/build
pnpm vite preview
```

The page holds the to-do app once. Two switches change the framework and the components, and the to-dos stay.

### Add a set or a framework

`react/`, `vue/` and `svelte/` know how a screen of cosplay is put together. A set of components brings seven parts and decides nothing: a page, a button, a switch, a field, a table, a window, and a stack of things. [`react/parts.ts`](react/parts.ts) says what each has to do.

So a new set is one folder for each framework, `<set>/<framework>/`, and its `index.tsx` or `index.ts` gives `draw`. With Svelte each part is a file of its own beside it. The tests find it there by themselves, and the page does once its two switches name the set and the framework.

### Our own components

`viewport/` uses a library that is private. Git leaves its folder `components/` empty unless it is asked for it, and then everything else is built and tested without it:

```sh
git submodule update --init --checkout --recursive components
```

## Project structure

```
cosplay/     the language and its engine, at the commit git names
components/  our own components, private
vue/         puts a screen together with Vue, from the parts of any set
react/       the same with React
svelte/      the same with Svelte
viewport/    the parts from our own components
shadcn/      the parts from shadcn. ui/ holds its files as they come
bootstrap/   the parts from Bootstrap
index.html   the page with the switches
page/        the to-do app with any of them
tests/       what each pair is held to
scripts/     the checks
```

## Testing instructions

```sh
scripts/check lint       # the file names and the types
scripts/check test       # cosplay stands at its commit, and the page can be built
scripts/check browser    # each pair in a real browser
scripts/check decisions  # the written rules
```

`scripts/tries` breaks the glue on purpose, and looks whether a test notices.

`scripts/check browser` holds each pair to the promises that cosplay's hook `draw` makes, and then uses the to-do app with the mouse and with keys alone, at three widths.

## Code style

- A tool's folder holds only what that tool needs. What decides something belongs to cosplay.
- Nothing in `cosplay/` is changed here.

## Contributing

Each commit is one Conventional Commits line. Run `git config core.hooksPath .hooks` once per clone to have it checked.

## License

[MIT](LICENSE)
