import '../style.css'
import { defineComponent, onMounted, useId, useTemplateRef } from 'vue'
import { drawWith } from '../../vue/draw.ts'
import { goBackAfter } from '../../vue/opener.ts'
import type { Parts } from '../../vue/parts.ts'
import { open } from '../open.ts'

const looks = { main: 'btn-primary', quiet: 'btn-outline-secondary', danger: 'btn-danger' } as const

const Page: Parts['Page'] = defineComponent((props, { slots }) => () => (
  <main class='page vstack align-items-start gap-3 p-4'>
    {props.heading && <h1 class='h2'>{props.heading}</h1>}
    {slots.default?.()}
  </main>
), { name: 'Page', props: ['heading'] })

const Button: Parts['Button'] = defineComponent((props) => () => (
  <button aria-disabled={props.isBusy} class={['btn', looks[props.look], props.isSmall && 'btn-sm', props.isBusy && 'opacity-50']} type={props.isSend ? 'submit' : 'button'} onClick={props.onPress}>{props.label}</button>
), { name: 'Button', props: ['label', 'look', 'isSmall', 'isBusy', 'isSend', 'onPress'] })

const Switch: Parts['Switch'] = defineComponent((props) => {
  // The browser turns it by itself, and only the engine says which side it is on.
  const turn = (event: Event): void => {
    (event.target as HTMLInputElement).checked = props.isOn
    props.onTurn(!props.isOn)
  }
  return () => (
    <span class='form-check form-switch'>
      <input aria-checked={props.isOn} aria-disabled={props.isBusy} aria-label={props.label} checked={props.isOn} class={['form-check-input', props.isBusy && 'opacity-50']} role='switch' type='checkbox' onChange={turn}/>
    </span>
  )
}, { name: 'Switch', props: ['label', 'isOn', 'isBusy', 'onTurn'] })

const Field: Parts['Field'] = defineComponent((props) => {
  const id = useId()
  return () => (
    <div class='w-100'>
      <label class='form-label' for={id}>{props.label}</label>
      <input aria-describedby={`${id}-wrong`} aria-invalid={props.wrong !== ''} class={['form-control', props.wrong && 'is-invalid']} id={id} type='text' value={props.text} onInput={(event) => props.onType((event.target as HTMLInputElement).value)}/>
      <div class='invalid-feedback' id={`${id}-wrong`} role='alert'>{props.wrong}</div>
    </div>
  )
}, { name: 'Field', props: ['label', 'text', 'wrong', 'onType'] })

const Table: Parts['Table'] = defineComponent((props) => () => (
  <div class='table-responsive w-100'>
    <table class='table align-middle'>
      <thead><tr>{props.columns.map((column, at) => <th key={at} scope='col'>{column}</th>)}</tr></thead>
      <tbody>{props.rows.map(({ id, cells }) => <tr key={id}>{cells.map((cell, at) => <td key={at}>{cell}</td>)}</tr>)}</tbody>
    </table>
  </div>
), { name: 'Table', props: ['columns', 'rows'] })

// The browser's own dialog keeps the focus inside. It would close by itself, and only the engine says when.
const Window: Parts['Window'] = defineComponent((props, { slots }) => {
  const id = useId()
  const frame = useTemplateRef<HTMLDialogElement>('frame')
  goBackAfter()
  onMounted(() => open(frame.value!))
  const leave = (event: Event): void => {
    event.preventDefault()
    props.onClose()
  }
  const send = (event: Event): void => {
    event.preventDefault()
    props.onSend()
  }
  return () => (
    <dialog ref='frame' aria-describedby={props.isQuestion && props.hasBody ? `${id}-body` : undefined} aria-labelledby={id} class='modal window' role={props.isQuestion ? 'alertdialog' : 'dialog'} onCancel={leave}>
      <form class='modal-content' onSubmit={send}>
        <div class='modal-header'>
          <h2 class='modal-title fs-5' id={id}>{props.heading}</h2>
          {!props.isQuestion && <button aria-label='Close' class='btn-close' type='button' onClick={props.onClose}/>}
        </div>
        {props.hasBody && <div class='modal-body' id={`${id}-body`}>{slots.default?.()}</div>}
        <div class='modal-footer'>{props.buttons()}</div>
      </form>
    </dialog>
  )
}, { name: 'Window', props: ['heading', 'isQuestion', 'hasBody', 'buttons', 'onSend', 'onClose'] })

const Stack: Parts['Stack'] = defineComponent((_, { slots }) => () => <div class='vstack align-items-start gap-2 w-100'>{slots.default?.()}</div>, { name: 'Stack' })

export const draw = drawWith({ Page, Button, Switch, Field, Table, Window, Stack })
