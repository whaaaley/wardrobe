import { defineComponent, type VNodeChild } from 'vue'
import type { Button as GivenButton, Cell, Event, List, Said, Screen as Given, Window } from '../cosplay/engine/hooks/interface.ts'
import type { Parts } from './parts.ts'

// A long word breaks, and the lines stay as they were typed.
const flows = { overflowWrap: 'anywhere', whiteSpace: 'pre-wrap' } as const

// Puts a screen of cosplay together from the parts of any set.
export const screenOf = ({ Page, Button, Switch, Field, Table, Window: Frame, Stack }: Parts) => {
  type Tell = (event: Event) => void

  const press = ({ id, label, isBusy }: GivenButton, tell: Tell, look: 'main' | 'quiet' | 'danger' = 'quiet', place: { isSmall?: boolean; isSend?: boolean } = {}): VNodeChild => {
    const { isSmall = true, isSend = false } = place
    return <Button key={id} isBusy={isBusy} isSend={isSend} isSmall={isSmall} label={label} look={look} onPress={() => { if (!isBusy && !isSend) tell({ kind: 'press', id }) }}/>
  }

  // A sentence, with the button that tries the same once more.
  const sentence = ({ text, again }: Said, tell: Tell): VNodeChild => (
    <Stack>
      <p class='m-0'>{text}</p>
      {again && press(again, tell)}
    </Stack>
  )
  const told = (said: Said | null, tell: Tell): VNodeChild => said && <div role='alert'>{sentence(said, tell)}</div>

  const shown = (cell: Cell, tell: Tell): VNodeChild => {
    if (cell.kind === 'nothing') return null
    if (cell.kind === 'text') return <span style={flows}>{cell.text}</span>
    if (cell.kind === 'button') return press(cell, tell)
    const { id, label, isOn, isBusy } = cell
    return <Switch isBusy={isBusy} isOn={isOn} label={label} onTurn={(next) => { if (!isBusy) tell({ kind: 'turn', id, isOn: next }) }}/>
  }

  // What is said about a row stands below its first text. That cell is made the same with and without it, so what stands in it keeps the focus.
  const cellsOf = ({ cells, says }: List['rows'][number], tell: Tell): VNodeChild[] => {
    const place = Math.max(0, cells.findIndex((cell) => cell.kind === 'text'))
    return cells.map((cell, at) => at === place ? <Stack>{shown(cell, tell)}{told(says, tell)}</Stack> : shown(cell, tell))
  }

  // What is said about a list is heard once it changes, so its place is there from the start.
  const listed = ({ id, says, columns, rows, more }: List, tell: Tell): VNodeChild => (
    <section key={id} style={{ width: '100%' }}>
      <div role='status'>{says && <div style={{ paddingBottom: '0.75rem' }}>{sentence(says, tell)}</div>}</div>
      <Stack>
        {columns.length > 0 && <Table columns={columns} rows={rows.map((row) => ({ id: row.id, cells: cellsOf(row, tell) }))}/>}
        {more && press(more, tell)}
      </Stack>
    </section>
  )

  const opened = ({ id, heading, isQuestion, fields, button, cancel, says }: Window, tell: Tell): VNodeChild => {
    const buttons = () => <>{press(cancel, tell, 'quiet', { isSmall: false })}{press(button, tell, isQuestion ? 'danger' : 'main', { isSmall: false, isSend: true })}</>
    const body = () => (
      <Stack>
        {fields.map((field) => <Field key={field.id} label={field.label} text={field.text} wrong={field.wrong ?? ''} onType={(text) => tell({ kind: 'type', id: field.id, text })}/>)}
        {told(says, tell)}
      </Stack>
    )
    return <Frame key={id} buttons={buttons} hasBody={fields.length > 0 || says !== null} heading={heading} isQuestion={isQuestion} v-slots={{ default: body }} onClose={() => tell({ kind: 'close', id })} onSend={() => { if (!button.isBusy) tell({ kind: 'press', id: button.id }) }}/>
  }

  // What says how something stands is heard once it changes, so its place stays the same for another sentence.
  const thingOf = (thing: Given['things'][number], at: number, tell: Tell): VNodeChild => {
    if (thing.kind === 'button') return press(thing, tell, 'main')
    if (thing.kind === 'list') return listed(thing, tell)
    return thing.kind === 'text' ? <p key={at} class='m-0' style={flows}>{thing.text}</p> : <div key={at} role='status'>{thing.text}</div>
  }

  return defineComponent(({ drawn }: { drawn: () => { screen: Given; tell: Tell } | null }) => () => {
    const now = drawn()
    if (now === null) return null
    const { screen: { heading, says, things, window }, tell } = now
    return (
      <>
        <Page heading={heading}>{[told(says, tell), ...things.map((thing, at) => thingOf(thing, at, tell))]}</Page>
        {window && opened(window, tell)}
      </>
    )
  }, { name: 'Screen', props: ['drawn'] })
}
