<script lang="ts">
  import { cn } from "../../utils";
  import type { WithOptionalClass } from "@sv0/components/utils/props";
  import type { DocumentStat } from "./types";
  import Pill from "./pill.svelte";

  /** Row of metrics. Three across from `sm`, stacked on phones. */
  let { items, class: className }: WithOptionalClass & {
    /** Metrics to show. */
    items: DocumentStat[];
  } = $props();
</script>

<dl data-slot="document-stats" class={cn("grid grid-cols-1 overflow-hidden rounded-xl border sm:grid-cols-3", className)}>
  {#each items as stat (stat.label)}
    <div class="flex flex-col gap-1.5 border-b p-4 last:border-b-0 sm:border-r sm:border-b-0 sm:last:border-r-0">
      <dt class="text-[0.7rem] tracking-wide text-muted-foreground uppercase">{stat.label}</dt>
      <dd class="flex items-baseline gap-2">
        <span class="font-mono text-3xl font-medium tracking-tight text-foreground">{stat.value}</span>
        {#if stat.delta}<Pill tone={stat.tone ?? "success"}>{stat.delta}</Pill>{/if}
      </dd>
      {#if stat.note}<dd class="text-xs text-muted-foreground">{stat.note}</dd>{/if}
    </div>
  {/each}
</dl>
