import { createApp, shallowRef } from 'vue'
import type { Event, Hooks, Screen } from '../cosplay/engine/hooks/interface.ts'
import type { Parts } from './parts.ts'
import { screenOf } from './Screen.tsx'

// A page can hold more than one place to draw on, and apps of its own, so no id is made twice.
let places = 0

// Each screen takes the place of the one before, and Vue finds out what changed.
export const drawWith = (parts: Parts) => {
  const Shown = screenOf(parts)
  return (place: Element): Hooks['draw'] => {
    const drawn = shallowRef<{ screen: Screen; tell: (event: Event) => void } | null>(null)
    const app = createApp(Shown, { drawn: () => drawn.value })
    app.config.idPrefix = `cosplay-vue-${++places}`
    app.mount(place)
    return (screen, tell) => { drawn.value = { screen, tell } }
  }
}
