<script lang="ts">
  import { cn } from "../../utils";
  import type { WithOptionalClass } from "@sv0/components/utils/props";
  import type { DocumentChecklistItem } from "./types";

  /** Checklist with a progress bar and the count done. Owners sit on the right. */
  let { items, class: className }: WithOptionalClass & {
    /** Items in order. */
    items: DocumentChecklistItem[];
  } = $props();

  const done = $derived(items.filter((i) => i.done).length);
  const percent = $derived(items.length > 0 ? Math.round((done / items.length) * 100) : 0);
</script>

<div data-slot="document-checklist" class={cn("flex flex-col gap-3", className)}>
  <div class="flex items-center gap-3 text-[0.7rem] tracking-wide text-muted-foreground uppercase">
    <span class="font-mono tabular-nums">{done}/{items.length} complete</span>
    <div role="progressbar" aria-valuemin={0} aria-valuemax={items.length} aria-valuenow={done} class="h-1 flex-1 overflow-hidden rounded-full bg-foreground/10">
      <div class="h-full rounded-full bg-foreground/60 transition-[width] duration-300 motion-reduce:transition-none" style:width={`${percent}%`}></div>
    </div>
  </div>
  <ul class="flex flex-col gap-1">
    {#each items as item (item.id)}
      <li class="flex items-center gap-3 rounded-lg px-2 py-2 text-[0.95rem]">
        <span aria-hidden="true" class={cn("grid size-4 shrink-0 place-items-center rounded-[4px] border", item.done ? "border-emerald-500 bg-emerald-500 text-black" : "border-foreground/25")}>
          {#if item.done}<svg class="size-2.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5" /></svg>{/if}
        </span>
        <span class={cn("min-w-0 flex-1", item.done ? "text-muted-foreground line-through" : "text-foreground")}>{item.label}</span>
        {#if item.owner}<span class="font-mono text-xs text-muted-foreground">{item.owner}</span>{/if}
      </li>
    {/each}
  </ul>
</div>
