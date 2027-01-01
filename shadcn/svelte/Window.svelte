<script lang="ts">
  import { newId } from '../../svelte/id.ts'
  import { goBackAfter } from '../../svelte/opener.ts'
  import type { WindowProps } from '../../svelte/parts.ts'
  import { AlertDialog, AlertDialogContent, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from './ui/alert-dialog/index.ts'
  import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from './ui/dialog/index.ts'

  // A window higher than the screen is scrolled.
  const fits = 'max-h-full overflow-y-auto'
  // The heading keeps clear of the button in the corner.
  const clear = 'px-6 sm:pl-0'

  const { heading, isQuestion, buttons, onSend, onClose, children }: WindowProps = $props()
  const id = newId()
  goBackAfter()
  let frame = $state<HTMLElement | null>(null)
  // shadcn looks for a cancel button of its own. The first button here is the one that cancels.
  const toCancel = (event: Event): void => {
    event.preventDefault()
    frame?.querySelector('button')?.focus()
  }
  const send = (event: Event): void => {
    event.preventDefault()
    onSend()
  }
</script>

<!-- shadcn's own heading is a div. -->
{#snippet title({ props }: { props: Record<string, unknown> })}<h2 {...props}>{heading}</h2>{/snippet}

{#if isQuestion}
  <AlertDialog bind:open={() => true, onClose}>
    <AlertDialogContent aria-describedby={children ? id : undefined} class={fits} bind:ref={frame} onOpenAutoFocus={toCancel}>
      <form class="grid gap-4" onsubmit={send}>
        <AlertDialogHeader><AlertDialogTitle child={title}/></AlertDialogHeader>
        {#if children}<div {id}>{@render children()}</div>{/if}
        <AlertDialogFooter>{@render buttons()}</AlertDialogFooter>
      </form>
    </AlertDialogContent>
  </AlertDialog>
{:else}
  <Dialog bind:open={() => true, onClose}>
    <DialogContent class={fits}>
      <form class="grid gap-6" onsubmit={send}>
        <DialogHeader class={clear}><DialogTitle child={title}/></DialogHeader>
        {@render children?.()}
        <DialogFooter>{@render buttons()}</DialogFooter>
      </form>
    </DialogContent>
  </Dialog>
{/if}
