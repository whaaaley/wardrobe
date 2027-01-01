import type { ComponentType, ReactNode } from 'react'

// What a set of components brings to be used with React. Screen.tsx puts a screen of cosplay together from these, and decides the same for every set.
export type Parts = Readonly<{
  // The whole screen.
  Page: ComponentType<{ heading: string; children: ReactNode }>
  // `look` says how much a button stands out. One that is busy keeps the focus, looks faint and does nothing. `isSend` marks the one that sends the window it stands in.
  Button: ComponentType<{ label: string; look: 'main' | 'quiet' | 'danger'; isSmall: boolean; isBusy: boolean; isSend: boolean; onPress: () => void }>
  Switch: ComponentType<{ label: string; isOn: boolean; isBusy: boolean; onTurn: (isOn: boolean) => void }>
  // `wrong` is empty when nothing is wrong, and belongs to the field for a screen reader too.
  Field: ComponentType<{ label: string; text: string; wrong: string; onType: (text: string) => void }>
  Table: ComponentType<{ columns: readonly string[]; rows: readonly Readonly<{ id: string; cells: readonly ReactNode[] }>[] }>
  // Lies over the screen and keeps the focus. Enter in a field and the button that sends are `onSend`, and Escape is `onClose`. Without anything to say or to type, `children` is null.
  Window: ComponentType<{ heading: string; isQuestion: boolean; buttons: ReactNode; onSend: () => void; onClose: () => void; children: ReactNode }>
  // Keeps what belongs together close to each other.
  Stack: ComponentType<{ children: ReactNode }>
}>
