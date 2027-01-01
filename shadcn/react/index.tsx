import '../style.css'
import { type FormEvent, useId } from 'react'
import { drawWith } from '../../react/draw.ts'
import { useOpener } from '../../react/opener.ts'
import type { Parts } from '../../react/parts.ts'
import { AlertDialog, AlertDialogContent, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from './ui/alert-dialog.tsx'
import { Button } from './ui/button.tsx'
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from './ui/dialog.tsx'
import { Input } from './ui/input.tsx'
import { Switch } from './ui/switch.tsx'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from './ui/table.tsx'

const looks = { main: 'default', quiet: 'outline', danger: 'destructive' } as const

// A window higher than the screen is scrolled.
const fits = 'max-h-full overflow-y-auto'
// The heading keeps clear of the button in the corner.
const clear = 'px-6 sm:pl-0'
// shadcn looks for a cancel button of its own. The first button here is the one that cancels.
const toCancel = (event: Event): void => {
  event.preventDefault()
  ;(event.currentTarget as HTMLElement).querySelector('button')?.focus()
}

export const draw = drawWith({
  Page: ({ heading, children }) => (
    <main className='grid max-w-3xl justify-items-start gap-6 p-6'>
      {heading && <h1 className='text-2xl font-semibold tracking-tight'>{heading}</h1>}
      {children}
    </main>
  ),
  Button: ({ label, look, isSmall, isBusy, isSend, onPress }) => (
    <Button aria-disabled={isBusy} className='aria-disabled:opacity-50' size={isSmall ? 'sm' : 'default'} type={isSend ? 'submit' : 'button'} variant={looks[look]} onClick={onPress}>{label}</Button>
  ),
  Switch: ({ label, isOn, isBusy, onTurn }) => <Switch aria-disabled={isBusy} aria-label={label} checked={isOn} className='aria-disabled:opacity-50' onCheckedChange={onTurn}/>,
  Field: ({ label, text, wrong, onType }) => {
    const id = useId()
    return (
      <div className='grid w-full gap-2'>
        <label className='text-sm font-medium' htmlFor={id}>{label}</label>
        <Input aria-describedby={`${id}-wrong`} aria-invalid={wrong !== ''} id={id} value={text} onChange={(event) => onType(event.target.value)}/>
        <p className='text-sm text-destructive empty:hidden' id={`${id}-wrong`} role='alert'>{wrong}</p>
      </div>
    )
  },
  Table: ({ columns, rows }) => (
    <Table>
      <TableHeader><TableRow>{columns.map((column, at) => <TableHead key={at}>{column}</TableHead>)}</TableRow></TableHeader>
      <TableBody>{rows.map(({ id, cells }) => <TableRow key={id}>{cells.map((cell, at) => <TableCell key={at} className='whitespace-normal'>{cell}</TableCell>)}</TableRow>)}</TableBody>
    </Table>
  ),
  Window: ({ heading, isQuestion, buttons, onSend, onClose, children }) => {
    const id = useId()
    const goBack = useOpener()
    const send = (event: FormEvent): void => {
      event.preventDefault()
      onSend()
    }
    if (isQuestion) {
      return (
        <AlertDialog open onOpenChange={onClose}>
          <AlertDialogContent aria-describedby={children ? id : undefined} className={fits} onOpenAutoFocus={toCancel} onCloseAutoFocus={goBack}>
            <form className='grid gap-4' onSubmit={send}>
              <AlertDialogHeader><AlertDialogTitle>{heading}</AlertDialogTitle></AlertDialogHeader>
              {children && <div id={id}>{children}</div>}
              <AlertDialogFooter>{buttons}</AlertDialogFooter>
            </form>
          </AlertDialogContent>
        </AlertDialog>
      )
    }
    return (
      <Dialog open onOpenChange={onClose}>
        <DialogContent aria-describedby={undefined} className={fits} onCloseAutoFocus={goBack}>
          <form className='grid gap-6' onSubmit={send}>
            <DialogHeader className={clear}><DialogTitle>{heading}</DialogTitle></DialogHeader>
            {children}
            <DialogFooter>{buttons}</DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    )
  },
  Stack: ({ children }) => <div className='grid w-full justify-items-start gap-2'>{children}</div>,
} satisfies Parts)
