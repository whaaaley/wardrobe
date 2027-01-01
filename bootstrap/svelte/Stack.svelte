<script lang="ts">
  import type { StackProps } from '../../svelte/parts.ts'

  const { children }: StackProps = $props()
</script>

<div class="vstack align-items-start gap-2 w-100">{@render children()}</div>
