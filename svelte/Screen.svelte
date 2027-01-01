<!-- Puts a screen of cosplay together from the parts of any set. -->
<script lang="ts">
  import type { Cell, Event, List, Said, Screen, Window } from '../cosplay/engine/hooks/interface.ts'
  import type { Parts } from './parts.ts'

  type Press = { id: string; label: string; isBusy: boolean }
  type Look = { look?: 'main' | 'quiet' | 'danger'; isSmall?: boolean; isSend?: boolean }

  const { parts }: { parts: Parts } = $props()
  const { Page, Button, Switch, Field, Table, Window: Frame, Stack } = $derived(parts)

  let drawn = $state.raw<{ screen: Screen; tell: (event: Event) => void }>()
  const tell = (event: Event): void => drawn?.tell(event)

  // Takes the newest screen, and whom to tell what is done on it.
  export function show(screen: Screen, tell: (event: Event) => void): void {
    drawn = { screen, tell }
  }

  // A long word breaks, and the lines stay as they were typed.
  const flows = 'overflow-wrap: anywhere; white-space: pre-wrap'

  // What is said about a row stands below its first text.
  const placeOf = (cells: readonly Cell[]): number => Math.max(0, cells.findIndex((cell) => cell.kind === 'text'))
</script>

{#snippet press({ id, label, isBusy }: Press, { look = 'quiet', isSmall = true, isSend = false }: Look)}
  <Button {isBusy} {isSend} {isSmall} {label} {look} onPress={() => { if (!isBusy && !isSend) tell({ kind: 'press', id }) }}/>
{/snippet}

<!-- A sentence, with the button that tries the same once more. -->
{#snippet sentence({ text, again }: Said)}
  <Stack><p class="m-0">{text}</p>{#if again}{@render press(again, {})}{/if}</Stack>
{/snippet}

{#snippet told(said: Said | null)}
  {#if said}<div role="alert">{@render sentence(said)}</div>{/if}
{/snippet}

{#snippet shown(cell: Cell)}
  {#if cell.kind === 'text'}
    <span style={flows}>{cell.text}</span>
  {:else if cell.kind === 'button'}
    {@render press(cell, {})}
  {:else if cell.kind === 'switch'}
    {const { id, label, isOn, isBusy } = $derived(cell)}
    <Switch {isBusy} {isOn} {label} onTurn={(next) => { if (!isBusy) tell({ kind: 'turn', id, isOn: next }) }}/>
  {/if}
{/snippet}

<!-- What is said about a list is heard once it changes, so its place is there from the start. A cell is made the same with and without what is said, so what stands in it keeps the focus. -->
{#snippet listed({ says, columns, rows, more }: List)}
  <section style="width: 100%">
    <div role="status">{#if says}<div style="padding-bottom: 0.75rem">{@render sentence(says)}</div>{/if}</div>
    <Stack>
      {#if columns.length > 0}
        <Table {columns} {rows}>
          {#snippet cell(row, column)}
            {const { cells, says: came } = $derived(rows[row])}
            {#if column === placeOf(cells)}
              <Stack>{@render shown(cells[column])}{@render told(came)}</Stack>
            {:else}
              {@render shown(cells[column])}
            {/if}
          {/snippet}
        </Table>
      {/if}
      {#if more}{@render press(more, {})}{/if}
    </Stack>
  </section>
{/snippet}

{#snippet opened({ id, heading, isQuestion, fields, button, cancel, says }: Window)}
  {#snippet body()}
    <Stack>
      {#each fields as { id, label, text, wrong } (id)}
        <Field {label} {text} wrong={wrong ?? ''} onType={(text) => tell({ kind: 'type', id, text })}/>
      {/each}
      {@render told(says)}
    </Stack>
  {/snippet}
  <Frame children={fields.length > 0 || says ? body : undefined} {heading} {isQuestion} onClose={() => tell({ kind: 'close', id })} onSend={() => { if (!button.isBusy) tell({ kind: 'press', id: button.id }) }}>
    {#snippet buttons()}
      {@render press(cancel, { isSmall: false })}
      {@render press(button, { isSend: true, isSmall: false, look: isQuestion ? 'danger' : 'main' })}
    {/snippet}
  </Frame>
{/snippet}

{#if drawn}
  {const { heading, says, things, window } = $derived(drawn.screen)}
  <Page {heading}>
    {@render told(says)}
    {#each things as thing, at ('id' in thing ? thing.id : at)}
      {#if thing.kind === 'button'}
        {@render press(thing, { look: 'main' })}
      {:else if thing.kind === 'list'}
        {@render listed(thing)}
      {:else if thing.kind === 'text'}
        <p class="m-0" style={flows}>{thing.text}</p>
      {:else}
        <!-- It is heard once it changes, so its place stays the same for another sentence. -->
        <div role="status">{thing.text}</div>
      {/if}
    {/each}
  </Page>
  {#if window}{#key window.id}{@render opened(window)}{/key}{/if}
{/if}
