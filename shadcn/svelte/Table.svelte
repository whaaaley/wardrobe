<script lang="ts">
  import type { TableProps } from '../../svelte/parts.ts'
  import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from './ui/table/index.ts'

  const { columns, rows, cell }: TableProps = $props()
</script>

<Table>
  <TableHeader><TableRow>{#each columns as column, at (at)}<TableHead>{column}</TableHead>{/each}</TableRow></TableHeader>
  <TableBody>{#each rows as { id, cells }, row (id)}<TableRow>{#each cells as _, at (at)}<TableCell class="whitespace-normal">{@render cell(row, at)}</TableCell>{/each}</TableRow>{/each}</TableBody>
</Table>
