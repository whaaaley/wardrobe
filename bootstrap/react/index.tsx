import '../style.css'
import { type FormEvent, type SyntheticEvent, useEffect, useId, useRef } from 'react'
import { drawWith } from '../../react/draw.ts'
import { useOpener } from '../../react/opener.ts'
import type { Parts } from '../../react/parts.ts'
import { open } from '../open.ts'

const looks = { main: 'btn-primary', quiet: 'btn-outline-secondary', danger: 'btn-danger' } as const

export const draw = drawWith({
  Page: ({ heading, children }) => (
    <main className='page vstack align-items-start gap-3 p-4'>
      {heading && <h1 className='h2'>{heading}</h1>}
      {children}
    </main>
  ),
  Button: ({ label, look, isSmall, isBusy, isSend, onPress }) => (
    <button aria-disabled={isBusy} className={`btn ${looks[look]} ${isSmall ? 'btn-sm' : ''} ${isBusy ? 'opacity-50' : ''}`} type={isSend ? 'submit' : 'button'} onClick={onPress}>{label}</button>
  ),
  Switch: ({ label, isOn, isBusy, onTurn }) => (
    <span className='form-check form-switch'>
      <input aria-checked={isOn} aria-disabled={isBusy} aria-label={label} checked={isOn} className={`form-check-input ${isBusy ? 'opacity-50' : ''}`} role='switch' type='checkbox' onChange={() => onTurn(!isOn)}/>
    </span>
  ),
  Field: ({ label, text, wrong, onType }) => {
    const id = useId()
    return (
      <div className='w-100'>
        <label className='form-label' htmlFor={id}>{label}</label>
        <input aria-describedby={`${id}-wrong`} aria-invalid={wrong !== ''} className={`form-control ${wrong && 'is-invalid'}`} id={id} type='text' value={text} onChange={(event) => onType(event.target.value)}/>
        <div className='invalid-feedback' id={`${id}-wrong`} role='alert'>{wrong}</div>
      </div>
    )
  },
  Table: ({ columns, rows }) => (
    <div className='table-responsive w-100'>
      <table className='table align-middle'>
        <thead><tr>{columns.map((column, at) => <th key={at} scope='col'>{column}</th>)}</tr></thead>
        <tbody>{rows.map(({ id, cells }) => <tr key={id}>{cells.map((cell, at) => <td key={at}>{cell}</td>)}</tr>)}</tbody>
      </table>
    </div>
  ),
  // The browser's own dialog keeps the focus inside. It would close by itself, and only the engine says when.
  Window: ({ heading, isQuestion, buttons, onSend, onClose, children }) => {
    const id = useId()
    const frame = useRef<HTMLDialogElement>(null)
    const goBack = useOpener()
    useEffect(() => {
      open(frame.current!)
      return goBack
    }, [])
    const leave = (event: SyntheticEvent): void => {
      event.preventDefault()
      onClose()
    }
    const send = (event: FormEvent): void => {
      event.preventDefault()
      onSend()
    }
    return (
      <dialog ref={frame} aria-describedby={isQuestion && children ? `${id}-body` : undefined} aria-labelledby={id} className='modal window' role={isQuestion ? 'alertdialog' : 'dialog'} onCancel={leave}>
        <form className='modal-content' onSubmit={send}>
          <div className='modal-header'>
            <h2 className='modal-title fs-5' id={id}>{heading}</h2>
            {!isQuestion && <button aria-label='Close' className='btn-close' type='button' onClick={onClose}/>}
          </div>
          {children && <div className='modal-body' id={`${id}-body`}>{children}</div>}
          <div className='modal-footer'>{buttons}</div>
        </form>
      </dialog>
    )
  },
  Stack: ({ children }) => <div className='vstack align-items-start gap-2 w-100'>{children}</div>,
} satisfies Parts)
