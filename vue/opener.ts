import { onUnmounted } from 'vue'

// Whoever closes a window goes on where they were when it opened.
export const goBackAfter = (): void => {
  const opener = document.activeElement
  onUnmounted(() => { if (opener instanceof HTMLElement) opener.focus() })
}
