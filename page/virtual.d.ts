declare module 'virtual:pairs' {
  import type { Hooks } from '../cosplay/engine/hooks/interface.ts'
  const pairs: Readonly<Record<string, () => Promise<Readonly<{ draw: (place: Element) => Hooks['draw'] }>>>>
  export default pairs
}
