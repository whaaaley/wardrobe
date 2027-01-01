import { existsSync, globSync } from 'node:fs'

// Our own components are private. Where they aren't there, everything else is still built and tried.
export const hasOurs = existsSync(new URL('../components/src', import.meta.url))
// Each folder with glue, such as shadcn-vue for shadcn with Vue.
export const pairs: readonly string[] = globSync('{viewport,shadcn,bootstrap}/*/index.tsx').map((path) => path.split('/').slice(0, 2).join('-')).filter((pair) => hasOurs || !pair.startsWith('viewport-')).sort()
