import { existsSync, globSync } from 'node:fs'

// Our own components are private. Where they aren't there, everything else is still built and tried.
export const hasOurs = existsSync(new URL('../components/src', import.meta.url))
// Each folder with glue by its pair, such as shadcn-vue for shadcn with Vue, and the file there that gives draw.
const files = new Map(globSync('{viewport,shadcn,bootstrap}/*/index.{ts,tsx}').map((path) => [path.split('/').slice(0, 2).join('-'), path]))
export const pairs: readonly string[] = [...files.keys()].filter((pair) => hasOurs || !pair.startsWith('viewport-')).sort()
export const fileOf = (pair: string): string | undefined => files.get(pair)
