<script lang="ts">
  import type { SwitchProps } from '../../svelte/parts.ts'
  import { Switch } from './ui/switch/index.ts'

  const { label, isOn, isBusy, onTurn }: SwitchProps = $props()
</script>

<Switch aria-disabled={isBusy} aria-label={label} class="aria-disabled:opacity-50" bind:checked={() => isOn, onTurn}/>
