<script lang="ts">
  import type { PageProps } from '../../svelte/parts.ts'

  const { heading, children }: PageProps = $props()
</script>

<main class="page vstack align-items-start gap-3 p-4">
  {#if heading}<h1 class="h2">{heading}</h1>{/if}
  {@render children()}
</main>
