import type { DefineSetupFnComponent, VNodeChild } from 'vue'

// What a set of components brings to be used with Vue. Screen.tsx puts a screen of cosplay together from these, and decides the same for every set.
// They are the same parts as in ../react/parts.ts, which says what each has to do. What React has as children stands in the slot called default here.
export type Parts = Readonly<{
  Page: DefineSetupFnComponent<{ heading: string }>
  Button: DefineSetupFnComponent<{ label: string; look: 'main' | 'quiet' | 'danger'; isSmall: boolean; isBusy: boolean; isSend: boolean; onPress: () => void }>
  Switch: DefineSetupFnComponent<{ label: string; isOn: boolean; isBusy: boolean; onTurn: (isOn: boolean) => void }>
  Field: DefineSetupFnComponent<{ label: string; text: string; wrong: string; onType: (text: string) => void }>
  Table: DefineSetupFnComponent<{ columns: readonly string[]; rows: readonly Readonly<{ id: string; cells: readonly VNodeChild[] }>[] }>
  Window: DefineSetupFnComponent<{ heading: string; isQuestion: boolean; hasBody: boolean; buttons: () => VNodeChild; onSend: () => void; onClose: () => void }>
  Stack: DefineSetupFnComponent<Record<never, never>>
}>
