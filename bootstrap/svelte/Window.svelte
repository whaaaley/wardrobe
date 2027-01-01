<!-- The browser's own dialog keeps the focus inside. It would close by itself, and only the engine says when. -->
<script lang="ts">
  import { onMount } from 'svelte'
  import { goBackAfter } from '../../svelte/opener.ts'
  import { newId } from '../../svelte/id.ts'
  import type { WindowProps } from '../../svelte/parts.ts'
  import { open } from '../open.ts'

  const id = newId()
  const { heading, isQuestion, buttons, onSend, onClose, children }: WindowProps = $props()
  let frame: HTMLDialogElement
  goBackAfter()
  onMount(() => open(frame))
  const leave = (event: Event): void => {
    event.preventDefault()
    onClose()
  }
  const send = (event: Event): void => {
    event.preventDefault()
    onSend()
  }
</script>

<dialog bind:this={frame} aria-describedby={isQuestion && children ? `${id}-body` : undefined} aria-labelledby={id} class="modal window" role={isQuestion ? 'alertdialog' : 'dialog'} oncancel={leave}>
  <form class="modal-content" onsubmit={send}>
    <div class="modal-header">
      <h2 class="modal-title fs-5" {id}>{heading}</h2>
      {#if !isQuestion}<button aria-label="Close" class="btn-close" type="button" onclick={onClose}></button>{/if}
    </div>
    {#if children}<div class="modal-body" id="{id}-body">{@render children()}</div>{/if}
    <div class="modal-footer">{@render buttons()}</div>
  </form>
</dialog>
