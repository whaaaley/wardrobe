// Svelte's own ids are c1, c2 and so on, which the page around may have too.
let made = 0
export const newId = (): string => `cosplay-svelte-${++made}`
