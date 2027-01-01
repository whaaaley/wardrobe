<script lang="ts">
  import type { TableProps } from '../../svelte/parts.ts'

  const { columns, rows, cell }: TableProps = $props()
</script>

<div class="table-responsive w-100">
  <table class="table align-middle">
    <thead><tr>{#each columns as column, at (at)}<th scope="col">{column}</th>{/each}</tr></thead>
    <tbody>{#each rows as { id, cells }, row (id)}<tr>{#each cells as _, at (at)}<td>{@render cell(row, at)}</td>{/each}</tr>{/each}</tbody>
  </table>
</div>
