import { mount } from 'svelte'
import type { Hooks } from '../cosplay/engine/hooks/interface.ts'
import type { Parts } from './parts.ts'
import Screen from './Screen.svelte'

// Each screen takes the place of the one before, and Svelte finds out what changed.
export const drawWith = (parts: Parts) => (place: Element): Hooks['draw'] => {
  const { show } = mount(Screen, { target: place, props: { parts } })
  return show
}
