<script lang="ts">
  import { newId } from '../../svelte/id.ts'
  import type { FieldProps } from '../../svelte/parts.ts'
  import { Input } from './ui/input/index.ts'

  const id = newId()
  const { label, text, wrong, onType }: FieldProps = $props()
</script>

<div class="grid w-full gap-2">
  <label class="text-sm font-medium" for={id}>{label}</label>
  <Input aria-describedby="{id}-wrong" aria-invalid={wrong !== ''} {id} type="text" bind:value={() => text, onType}/>
  <p class="text-sm text-destructive empty:hidden" id="{id}-wrong" role="alert">{wrong}</p>
</div>
