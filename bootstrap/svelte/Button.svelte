<script lang="ts">
  import type { ButtonProps } from '../../svelte/parts.ts'

  const looks = { main: 'btn-primary', quiet: 'btn-outline-secondary', danger: 'btn-danger' } as const
  const { label, look, isSmall, isBusy, isSend, onPress }: ButtonProps = $props()
</script>

<button aria-disabled={isBusy} class={['btn', looks[look], isSmall && 'btn-sm', isBusy && 'opacity-50']} type={isSend ? 'submit' : 'button'} onclick={onPress}>{label}</button>
