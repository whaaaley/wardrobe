<script lang="ts">
  import type { PageProps } from '../../svelte/parts.ts'

  const { heading, children }: PageProps = $props()
</script>

<main class="grid max-w-3xl justify-items-start gap-6 p-6">
  {#if heading}<h1 class="text-2xl font-semibold tracking-tight">{heading}</h1>{/if}
  {@render children()}
</main>
