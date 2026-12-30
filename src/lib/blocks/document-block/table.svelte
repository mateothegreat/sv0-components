<script lang="ts">
  import { cn } from "../../utils";
  import type { WithOptionalClass } from "@sv0/components/utils/props";
  import type { DocumentTableRow } from "./types";
  import Pill from "./pill.svelte";

  /** Milestones table with a status pill per row. Scrolls sideways on phones rather than squeezing. */
  let { rows, class: className }: WithOptionalClass & {
    /** Rows in order. */
    rows: DocumentTableRow[];
  } = $props();
</script>

<div data-slot="document-table" class={cn("overflow-x-auto rounded-xl border", className)}>
  <table class="w-full min-w-[30rem] text-sm">
    <thead class="text-left text-[0.7rem] tracking-wide text-muted-foreground uppercase">
      <tr class="border-b"><th class="px-4 py-2.5 font-medium">Milestone</th><th class="px-4 py-2.5 font-medium">Date</th><th class="px-4 py-2.5 font-medium">Owner</th><th class="px-4 py-2.5 font-medium">Status</th></tr>
    </thead>
    <tbody>
      {#each rows as row (row.id)}
        <tr class="border-b last:border-b-0">
          <td class="px-4 py-2.5 text-foreground">{row.milestone}</td>
          <td class="px-4 py-2.5 font-mono text-xs text-muted-foreground">{row.date}</td>
          <td class="px-4 py-2.5 text-foreground/80">{row.owner}</td>
          <td class="px-4 py-2.5"><Pill tone={row.status.tone}>{row.status.label}</Pill></td>
        </tr>
      {/each}
    </tbody>
  </table>
</div>
