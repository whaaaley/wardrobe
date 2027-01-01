// The browser would begin at the button in the corner. A form begins at its first field, and a question at the button that changes nothing.
export const open = (frame: HTMLDialogElement): void => {
  frame.showModal()
  frame.querySelector<HTMLElement>('.modal-body input, .modal-footer button')?.focus()
}
