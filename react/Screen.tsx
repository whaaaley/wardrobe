import type { Cell, Event, List, Said as Sentence, Screen as Given, Window } from '../cosplay/engine/hooks/interface.ts'
import type { Parts } from './parts.ts'

// A long word breaks, and the lines stay as they were typed.
const flows = { overflowWrap: 'anywhere', whiteSpace: 'pre-wrap' } as const

// Puts a screen of cosplay together from the parts of any set.
export const screenOf = ({ Page, Button, Switch, Field, Table, Window: Frame, Stack }: Parts) => {
  type Tell = { tell: (event: Event) => void }
  type Press = Tell & { button: { id: string; label: string; isBusy: boolean }; look?: 'main' | 'quiet' | 'danger'; isSmall?: boolean; isSend?: boolean }

  const Press = ({ button: { id, label, isBusy }, look = 'quiet', isSmall = true, isSend = false, tell }: Press) => (
    <Button isBusy={isBusy} isSend={isSend} isSmall={isSmall} label={label} look={look} onPress={() => { if (!isBusy && !isSend) tell({ kind: 'press', id }) }}/>
  )

  // A sentence, with the button that tries the same once more.
  const Said = ({ said: { text, again }, tell }: Tell & { said: Sentence }) => (
    <Stack>
      <p className='m-0'>{text}</p>
      {again && <Press button={again} tell={tell}/>}
    </Stack>
  )
  const Told = ({ said, tell }: Tell & { said: Sentence | null }) => said && <div role='alert'><Said said={said} tell={tell}/></div>

  const Shown = ({ cell, tell }: Tell & { cell: Cell }) => {
    if (cell.kind === 'nothing') return null
    if (cell.kind === 'text') return <span style={flows}>{cell.text}</span>
    if (cell.kind === 'button') return <Press button={cell} tell={tell}/>
    const { id, label, isOn, isBusy } = cell
    return <Switch isBusy={isBusy} isOn={isOn} label={label} onTurn={(next) => { if (!isBusy) tell({ kind: 'turn', id, isOn: next }) }}/>
  }

  // What is said about a list is heard once it changes, so its place is there from the start. What is said about a row stands below its first text, and that cell is made the same with and without it, so what stands in it keeps the focus.
  const Listed = ({ list: { says, columns, rows, more }, tell }: Tell & { list: List }) => {
    const cellsOf = ({ cells, says: told }: List['rows'][number]) => {
      const place = Math.max(0, cells.findIndex((cell) => cell.kind === 'text'))
      return cells.map((cell, at) => at === place ? <Stack key={at}><Shown cell={cell} tell={tell}/><Told said={told} tell={tell}/></Stack> : <Shown key={at} cell={cell} tell={tell}/>)
    }
    return (
      <section style={{ width: '100%' }}>
        <div role='status'>{says && <div style={{ paddingBottom: '0.75rem' }}><Said said={says} tell={tell}/></div>}</div>
        <Stack>
          {columns.length > 0 && <Table columns={columns} rows={rows.map((row) => ({ id: row.id, cells: cellsOf(row) }))}/>}
          {more && <Press button={more} tell={tell}/>}
        </Stack>
      </section>
    )
  }

  const Opened = ({ window: { id, heading, isQuestion, fields, button, cancel, says }, tell }: Tell & { window: Window }) => {
    const buttons = <><Press button={cancel} isSmall={false} tell={tell}/><Press isSend button={button} isSmall={false} look={isQuestion ? 'danger' : 'main'} tell={tell}/></>
    return (
      <Frame buttons={buttons} heading={heading} isQuestion={isQuestion} onClose={() => tell({ kind: 'close', id })} onSend={() => { if (!button.isBusy) tell({ kind: 'press', id: button.id }) }}>
        {(fields.length > 0 || says) && (
          <Stack>
            {fields.map((field) => <Field key={field.id} label={field.label} text={field.text} wrong={field.wrong ?? ''} onType={(text) => tell({ kind: 'type', id: field.id, text })}/>)}
            <Told said={says} tell={tell}/>
          </Stack>
        )}
      </Frame>
    )
  }

  // What says how something stands is heard once it changes, so its place stays the same for another sentence.
  const Thing = ({ thing, tell }: Tell & { thing: Given['things'][number] }) => {
    if (thing.kind === 'button') return <Press button={thing} look='main' tell={tell}/>
    if (thing.kind === 'list') return <Listed list={thing} tell={tell}/>
    return thing.kind === 'text' ? <p className='m-0' style={flows}>{thing.text}</p> : <div role='status'>{thing.text}</div>
  }

  return ({ screen: { heading, says, things, window }, tell }: Tell & { screen: Given }) => (
    <>
      <Page heading={heading}>
        <Told said={says} tell={tell}/>
        {things.map((thing, at) => <Thing key={'id' in thing ? thing.id : at} tell={tell} thing={thing}/>)}
      </Page>
      {window && <Opened key={window.id} tell={tell} window={window}/>}
    </>
  )
}
