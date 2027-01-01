import '../style.css'
import { defineComponent, inject, onMounted, provide, useId, useTemplateRef, type VNodeChild } from 'vue'
import ViewportButton from '@onclick/components/form/Button.tsx'
import ViewportSwitch from '@onclick/components/form/Switch.tsx'
import TextField from '@onclick/components/form/TextField.tsx'
import Dialog from '@onclick/components/overlay/Dialog.tsx'
import type { Row } from '@onclick/components/tables/BaseTable.tsx'
import ResourceTable from '@onclick/components/tables/ResourceTable.tsx'
import { drawWith } from '../../vue/draw.ts'
import { goBackAfter } from '../../vue/opener.ts'
import type { Parts } from '../../vue/parts.ts'

// The buttons of a window stand below its form and not inside, so the one that sends names the form.
const FORM = 'form'

const Page: Parts['Page'] = defineComponent((props, { slots }) => () => (
  <main class='grid max-w-3xl justify-items-start gap-6 p-6'>
    {props.heading && <h1 class='font-display text-2xl font-semibold'>{props.heading}</h1>}
    {slots.default?.()}
  </main>
), { name: 'Page', props: ['heading'] })

const Button: Parts['Button'] = defineComponent((props) => {
  const form = inject<string | null>(FORM, null)
  return () => {
    const { label, look, isSmall, isBusy, isSend, onPress } = props
    const color = { main: 'primary', quiet: 'outline-dark', danger: 'outline-rose' } as const
    return <ViewportButton {...(isSend ? { form, 'data-question': look === 'danger' ? '' : undefined } : {})} aria-disabled={isBusy} class='aria-disabled:opacity-50' color={color[look]} size={isSmall ? 'sm' : 'md'} text={label} type={isSend ? 'submit' : 'button'} onClick={onPress}/>
  }
}, { name: 'Button', props: ['label', 'look', 'isSmall', 'isBusy', 'isSend', 'onPress'] })

const Switch: Parts['Switch'] = defineComponent((props) => () => (
  <ViewportSwitch active={props.isOn} aria-disabled={props.isBusy} ariaLabel={props.label} class='aria-disabled:opacity-50' size='sm' onUpdate:active={props.onTurn}/>
), { name: 'Switch', props: ['label', 'isOn', 'isBusy', 'onTurn'] })

const Field: Parts['Field'] = defineComponent((props) => {
  const id = useId()
  return () => (
    <div class='grid w-full gap-2'>
      <label class='text-sm font-medium' for={id}>{props.label}</label>
      <TextField aria-describedby={`${id}-wrong`} aria-invalid={props.wrong !== ''} id={id} modelValue={props.text} onUpdate:modelValue={props.onType}/>
      <p class='text-sm text-rose-400 empty:hidden' id={`${id}-wrong`} role='alert'>{props.wrong}</p>
    </div>
  )
}, { name: 'Field', props: ['label', 'text', 'wrong', 'onType'] })

const Table: Parts['Table'] = defineComponent((props) => () => (
  <ResourceTable
    class='w-full'
    columns={props.columns.map((label, at) => ({ key: `cell-${at}`, label }))}
    rows={props.rows as unknown as Row[]}
    v-slots={Object.fromEntries(props.columns.map((_, at) => [`cell-${at}`, (row: Row) => <div class='py-2 whitespace-normal'>{(row.cells as VNodeChild[])[at]}</div>]))}
  />
), { name: 'Table', props: ['columns', 'rows'] })

// A dialog of ours takes no description, so what is said in a question is tied to it from here.
const Body = defineComponent((props: { id: string; isQuestion: boolean; onSend: (event: Event) => void }, { slots }) => {
  const form = useTemplateRef<HTMLFormElement>('form')
  onMounted(() => { if (props.isQuestion) form.value!.closest('[role=dialog]')!.setAttribute('aria-describedby', props.id) })
  return () => <form ref='form' class='grid gap-6' id={props.id} onSubmit={props.onSend}>{slots.default?.()}</form>
}, { name: 'Body', props: ['id', 'isQuestion', 'onSend'] })

const Window: Parts['Window'] = defineComponent((props, { slots }) => {
  const form = useId()
  provide(FORM, form)
  goBackAfter()
  const send = (event: Event): void => {
    event.preventDefault()
    props.onSend()
  }
  // Without a body our window has no room for the form, and a button only sends one that is there.
  const footer = () => <>{!props.hasBody && <form hidden id={form} onSubmit={send}/>}{props.buttons()}</>
  const body = () => <Body id={form} isQuestion={props.isQuestion} onSend={send}>{slots.default?.()}</Body>
  return () => <Dialog hasBody={props.hasBody} hasFooter open size={props.isQuestion ? 'sm' : 'md'} title={props.heading} v-slots={{ default: body, footer }} onClose={props.onClose}/>
}, { name: 'Window', props: ['heading', 'isQuestion', 'hasBody', 'buttons', 'onSend', 'onClose'] })

const Stack: Parts['Stack'] = defineComponent((_, { slots }) => () => <div class='grid w-full justify-items-start gap-3'>{slots.default?.()}</div>, { name: 'Stack' })

export const draw = drawWith({ Page, Button, Switch, Field, Table, Window, Stack })
