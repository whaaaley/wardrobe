<script lang="ts">
  import type { ButtonProps } from '../../svelte/parts.ts'
  import { Button } from './ui/button/index.ts'

  const looks = { main: 'default', quiet: 'outline', danger: 'destructive' } as const
  const { label, look, isSmall, isBusy, isSend, onPress }: ButtonProps = $props()
</script>

<Button aria-disabled={isBusy} size={isSmall ? 'sm' : 'default'} type={isSend ? 'submit' : 'button'} variant={looks[look]} onclick={onPress}>{label}</Button>
