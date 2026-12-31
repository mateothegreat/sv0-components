<script lang="ts">
  import { cn } from "../../utils";
  import type { PropRow } from "./types";

  /**
   * Documents a component's props in a table. Each row is one prop. Long types and descriptions wrap
   * inside their cells, and the table scrolls sideways only when a cell cannot shrink any further.
   */
  let {
    rows = [],
    class: className
  }: {
    /** Props to document, in display order. */
    rows?: PropRow[];
    /** Extra classes on the wrapper. */
    class?: string | string[];
  } = $props();
</script>

<div
  data-slot="props-table"
  class={cn(
    "overflow-x-auto rounded-xl border border-border bg-card shadow-sm",
    ...(Array.isArray(className) ? className : [className])
  )}>
  <table class="w-full min-w-[32rem] table-auto text-left text-sm">
    <thead class="bg-muted/50 font-mono text-xs tracking-widest text-muted-foreground uppercase">
      <tr>
        <th scope="col" class="px-4 py-2.5 font-medium">Prop</th>
        <th scope="col" class="px-4 py-2.5 font-medium">Type</th>
        <th scope="col" class="px-4 py-2.5 font-medium">Default</th>
        <th scope="col" class="px-4 py-2.5 font-medium">Description</th>
      </tr>
    </thead>
    <tbody class="divide-y divide-border">
      {#each rows as row (row.name)}
        <tr data-slot="props-table-row" class="align-top transition-colors duration-300 hover:bg-muted/40">
          <td class="px-4 py-3 font-mono text-xs whitespace-nowrap text-sky-600 dark:text-sky-400">
            {row.name}{#if row.required}<span class="text-fuchsia-600 dark:text-fuchsia-400" aria-label="required">*</span>{/if}
          </td>
          <td class="px-4 py-3">
            <code class="inline-block max-w-full rounded-md bg-muted px-1.5 py-0.5 font-mono text-xs whitespace-nowrap text-foreground ring-1 ring-border">{row.type}</code>
          </td>
          <td class="px-4 py-3 font-mono text-xs break-words text-muted-foreground">
            {row.default ?? "—"}
          </td>
          <td class="px-4 py-3 leading-relaxed break-words text-muted-foreground">{row.description}</td>
        </tr>
      {/each}
    </tbody>
  </table>
</div>
