// Starts the to-do app with the glue that the address names. The back end and the addresses are in memory, and come from the page around when there is one.
import engineFile from '../cosplay/engine/build/engine.wasm?url&inline'
import programFile from '../cosplay/engine/build/todo.program?url&inline'
import { start } from '../cosplay/engine/hooks/drive.ts'
import { chosen } from './pairs.ts'
import { shared, type Shared } from './shared.ts'

// Both are small enough to stand in the script, so the page asks for no further file.
const bytesOf = (inline: string): ArrayBuffer => Uint8Array.fromBase64(inline.slice(inline.indexOf(',') + 1)).buffer

const { draw } = await chosen()
const { server, places } = (parent as Window & { shared?: Shared }).shared ?? shared()
start(new WebAssembly.Module(bytesOf(engineFile)), bytesOf(programFile), { draw: draw(document.querySelector('#app')!), load: server.reply, act: server.reply, go: places.go }, 'mia')
// Loses the next reply of a procedure, for the tests and for whoever wants to see what is said then.
Object.assign(globalThis, { trouble: (procedure: string) => server.trouble(procedure, { lost: true }) })
