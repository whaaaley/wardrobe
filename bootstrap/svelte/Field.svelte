<script lang="ts">
  import { newId } from '../../svelte/id.ts'
  import type { FieldProps } from '../../svelte/parts.ts'

  const id = newId()
  const { label, text, wrong, onType }: FieldProps = $props()
</script>

<div class="w-100">
  <label class="form-label" for={id}>{label}</label>
  <input aria-describedby="{id}-wrong" aria-invalid={wrong !== ''} class={['form-control', wrong && 'is-invalid']} {id} type="text" bind:value={() => text, onType}>
  <div class="invalid-feedback" id="{id}-wrong" role="alert">{wrong}</div>
</div>
