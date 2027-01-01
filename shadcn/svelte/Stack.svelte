<script lang="ts">
  import type { StackProps } from '../../svelte/parts.ts'

  const { children }: StackProps = $props()
</script>

<div class="grid w-full justify-items-start gap-2">{@render children()}</div>
