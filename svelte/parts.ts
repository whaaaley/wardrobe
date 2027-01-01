import type { Component, Snippet } from 'svelte'

// What a set of components brings to be used with Svelte. Screen.svelte puts a screen of cosplay together from these, and decides the same for every set.
export type PageProps = { heading: string; children: Snippet }
// `look` says how much a button stands out. One that is busy keeps the focus, looks faint and does nothing. `isSend` marks the one that sends the window it stands in.
export type ButtonProps = { label: string; look: 'main' | 'quiet' | 'danger'; isSmall: boolean; isBusy: boolean; isSend: boolean; onPress: () => void }
export type SwitchProps = { label: string; isOn: boolean; isBusy: boolean; onTurn: (isOn: boolean) => void }
// `wrong` is empty when nothing is wrong, and belongs to the field for a screen reader too.
export type FieldProps = { label: string; text: string; wrong: string; onType: (text: string) => void }
// `cell` draws what stands in a row, by the places of the row and the column.
export type TableProps = { columns: readonly string[]; rows: readonly Readonly<{ id: string; cells: readonly unknown[] }>[]; cell: Snippet<[row: number, column: number]> }
// Lies over the screen and keeps the focus. Enter in a field and the button that sends are `onSend`, and Escape is `onClose`. Without anything to say or to type, `children` is left out.
export type WindowProps = { heading: string; isQuestion: boolean; buttons: Snippet; onSend: () => void; onClose: () => void; children?: Snippet | undefined }
// Keeps what belongs together close to each other.
export type StackProps = { children: Snippet }

export type Parts = Readonly<{
  Page: Component<PageProps>
  Button: Component<ButtonProps>
  Switch: Component<SwitchProps>
  Field: Component<FieldProps>
  Table: Component<TableProps>
  Window: Component<WindowProps>
  Stack: Component<StackProps>
}>
