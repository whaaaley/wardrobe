import '../style.css'
import { defineComponent, useId } from 'vue'
import { drawWith } from '../../vue/draw.ts'
import { goBackAfter } from '../../vue/opener.ts'
import type { Parts } from '../../vue/parts.ts'
import { AlertDialog, AlertDialogContent, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from './ui/alert-dialog/index.ts'
import { Button as ShadButton } from './ui/button/index.ts'
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from './ui/dialog/index.ts'
import { Input } from './ui/input/index.ts'
import { Switch as ShadSwitch } from './ui/switch/index.ts'
import { Table as ShadTable, TableBody, TableCell, TableHead, TableHeader, TableRow } from './ui/table/index.ts'

const looks = { main: 'default', quiet: 'outline', danger: 'destructive' } as const

// A window higher than the screen is scrolled.
const fits = 'max-h-full overflow-y-auto'
// The heading keeps clear of the button in the corner.
const clear = 'px-6 sm:pl-0'

const Page: Parts['Page'] = defineComponent((props, { slots }) => () => (
  <main class='grid max-w-3xl justify-items-start gap-6 p-6'>
    {props.heading && <h1 class='text-2xl font-semibold tracking-tight'>{props.heading}</h1>}
    {slots.default?.()}
  </main>
), { name: 'Page', props: ['heading'] })

const Button: Parts['Button'] = defineComponent((props) => () => (
  <ShadButton {...{ type: props.isSend ? 'submit' : 'button', onClick: props.onPress }} aria-disabled={props.isBusy} class='aria-disabled:opacity-50' size={props.isSmall ? 'sm' : 'default'} variant={looks[props.look]}>{props.label}</ShadButton>
), { name: 'Button', props: ['label', 'look', 'isSmall', 'isBusy', 'isSend', 'onPress'] })

const Switch: Parts['Switch'] = defineComponent((props) => () => (
  <ShadSwitch aria-disabled={props.isBusy} aria-label={props.label} class='aria-disabled:opacity-50' modelValue={props.isOn} onUpdate:modelValue={props.onTurn}/>
), { name: 'Switch', props: ['label', 'isOn', 'isBusy', 'onTurn'] })

const Field: Parts['Field'] = defineComponent((props) => {
  const id = useId()
  return () => (
    <div class='grid w-full gap-2'>
      <label class='text-sm font-medium' for={id}>{props.label}</label>
      <Input aria-describedby={`${id}-wrong`} aria-invalid={props.wrong !== ''} {...{ id }} modelValue={props.text} onUpdate:modelValue={(text) => props.onType(String(text))}/>
      <p class='text-sm text-destructive empty:hidden' id={`${id}-wrong`} role='alert'>{props.wrong}</p>
    </div>
  )
}, { name: 'Field', props: ['label', 'text', 'wrong', 'onType'] })

const Table: Parts['Table'] = defineComponent((props) => () => (
  <ShadTable>
    <TableHeader><TableRow>{props.columns.map((column, at) => <TableHead key={at}>{column}</TableHead>)}</TableRow></TableHeader>
    <TableBody>{props.rows.map(({ id, cells }) => <TableRow key={id}>{cells.map((cell, at) => <TableCell key={at} class='whitespace-normal'>{cell}</TableCell>)}</TableRow>)}</TableBody>
  </ShadTable>
), { name: 'Table', props: ['columns', 'rows'] })

const Window: Parts['Window'] = defineComponent((props, { slots }) => {
  const id = useId()
  goBackAfter()
  const send = (event: Event): void => {
    event.preventDefault()
    props.onSend()
  }
  return () => props.isQuestion ? (
    <AlertDialog open onUpdate:open={props.onClose}>
      <AlertDialogContent aria-describedby={props.hasBody ? id : undefined} class={fits}>
        <form class='grid gap-4' onSubmit={send}>
          <AlertDialogHeader><AlertDialogTitle>{props.heading}</AlertDialogTitle></AlertDialogHeader>
          {props.hasBody && <div id={id}>{slots.default?.()}</div>}
          <AlertDialogFooter>{props.buttons()}</AlertDialogFooter>
        </form>
      </AlertDialogContent>
    </AlertDialog>
  ) : (
    <Dialog open onUpdate:open={props.onClose}>
      <DialogContent aria-describedby={undefined} class={fits}>
        <form class='grid gap-6' onSubmit={send}>
          <DialogHeader class={clear}><DialogTitle>{props.heading}</DialogTitle></DialogHeader>
          {slots.default?.()}
          <DialogFooter>{props.buttons()}</DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}, { name: 'Window', props: ['heading', 'isQuestion', 'hasBody', 'buttons', 'onSend', 'onClose'] })

const Stack: Parts['Stack'] = defineComponent((_, { slots }) => () => <div class='grid w-full justify-items-start gap-2'>{slots.default?.()}</div>, { name: 'Stack' })

export const draw = drawWith({ Page, Button, Switch, Field, Table, Window, Stack })
