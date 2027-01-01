import { backEnd, history } from '../cosplay/engine/tests/memory.ts'

// Somebody's to-dos, and the address they are at.
export const shared = () => {
  const server = backEnd()
  server.put('Water the plants', 'Buy bread', 'Call the plumber')
  return { server, places: history('/lists/chores') }
}
export type Shared = ReturnType<typeof shared>
