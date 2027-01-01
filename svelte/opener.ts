import { onDestroy } from 'svelte'

// Whoever closes a window goes on where they were when it opened.
export const goBackAfter = (): void => {
  const opener = document.activeElement
  onDestroy(() => { if (opener instanceof HTMLElement) opener.focus() })
}
