// Every set of components with every framework it has glue for. vite.config.ts makes the list from the folders, so shadcn/vue is called shadcn-vue.
import found from 'virtual:pairs'

export const pairs = new Map(Object.entries(found))
// The address says after # which pair draws, so each page is there once. Another one begins the page anew.
export const chosen = async () => {
  addEventListener('hashchange', () => location.reload())
  const pair = location.hash.slice(1)
  const load = pairs.get(pair)
  if (load === undefined) throw new Error(`no glue is called ${pair}. There is ${[...pairs.keys()].join(', ')}`)
  return load()
}
