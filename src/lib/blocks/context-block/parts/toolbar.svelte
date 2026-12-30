<script lang="ts">
  import { cn } from "../../../utils";
  import { useContextBlock } from "../context";
  import Icon from "./icon.svelte";
  import type { ContextItemType } from "../types";
  import type { WithOptionalClass } from "@sv0/components/utils/props";

  /** Search field and a type filter. The filter only shows types that exist in the list. */
  let { class: className }: WithOptionalClass = $props();

  const ctx = useContextBlock();
  const options = $derived<("all" | ContextItemType)[]>(["all", ...ctx.types]);
  const labelOf = (o: "all" | ContextItemType) => (o === "all" ? ctx.labels.all : ctx.labels.typeLabels[o]);
</script>

<div data-slot="context-block-toolbar" class={cn("flex flex-wrap items-center gap-2 p-1.5 pb-2", className)}>
  <label class="flex h-8 min-w-40 flex-1 items-center gap-2 rounded-full bg-foreground/[0.05] px-3 text-muted-foreground focus-within:text-foreground">
    <Icon name="search" weight={2.5} class="size-3.5" />
    <input
      type="search"
      bind:value={ctx.query}
      placeholder={ctx.labels.searchPlaceholder}
      aria-label={ctx.labels.searchAria}
      class="h-full min-w-0 flex-1 bg-transparent text-[0.8125rem] text-foreground outline-none placeholder:text-muted-foreground" />
  </label>
  {#if options.length > 2}
    <div role="radiogroup" aria-label={ctx.labels.typeFilterAria} class="flex rounded-full bg-foreground/[0.05] p-0.5 text-xs">
      {#each options as option (option)}
        <button
          type="button"
          role="radio"
          aria-checked={ctx.filter === option}
          class={cn(
            "rounded-full px-2.5 py-1 transition-colors",
            ctx.filter === option ? "bg-background text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"
          )}
          onclick={() => (ctx.filter = option)}>{labelOf(option)}</button>
      {/each}
    </div>
  {/if}
</div>
