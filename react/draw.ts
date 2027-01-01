import { createElement } from 'react'
import { createRoot } from 'react-dom/client'
import type { Hooks } from '../cosplay/engine/hooks/interface.ts'
import type { Parts } from './parts.ts'
import { screenOf } from './Screen.tsx'

// A page can hold more than one place to draw on, and apps of its own, so no id is made twice.
let places = 0

// Each screen takes the place of the one before, and React finds out what changed.
export const drawWith = (parts: Parts) => {
  const Screen = screenOf(parts)
  return (place: Element): Hooks['draw'] => {
    const root = createRoot(place, { identifierPrefix: `cosplay-react-${++places}` })
    return (screen, tell) => root.render(createElement(Screen, { screen, tell }))
  }
}
