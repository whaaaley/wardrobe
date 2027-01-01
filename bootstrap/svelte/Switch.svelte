<script lang="ts">
  import type { SwitchProps } from '../../svelte/parts.ts'

  const { label, isOn, isBusy, onTurn }: SwitchProps = $props()
  // The browser turns it by itself, and only the engine says which side it is on.
  const turn = (event: Event & { currentTarget: HTMLInputElement }): void => {
    event.currentTarget.checked = isOn
    onTurn(!isOn)
  }
</script>

<span class="form-check form-switch">
  <input aria-checked={isOn} aria-disabled={isBusy} aria-label={label} checked={isOn} class={['form-check-input', isBusy && 'opacity-50']} role="switch" type="checkbox" onchange={turn}>
</span>
