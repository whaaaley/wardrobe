import { useState } from 'react'

// Whoever closes a window goes on where they were when it opened. Gives what puts the focus back there.
export const useOpener = (): (() => void) => {
  const [opener] = useState(() => document.activeElement)
  return () => { if (opener instanceof HTMLElement) opener.focus() }
}
