<script lang="ts">
  import { cn } from "../../../utils";
  import { useContextBlock } from "../context";
  import { colorOf, costOf } from "../math";
  import Icon from "./icon.svelte";
  import ModeToggle from "./mode-toggle.svelte";
  import type { ContextItem } from "../types";
  import type { WithOptionalClass } from "@sv0/components/utils/props";

  /**
   * One source: checkbox, type icon, name, detail or excerpt note, mode toggle, token cost.
   * Hovering a selected row previews its segment in the bar.
   */
  let { item, class: className }: WithOptionalClass & {
    /** The source to show. */
    item: ContextItem;
  } = $props();

  const ctx = useContextBlock();
  const on = $derived(ctx.isSelected(item.id));
  const mode = $derived(ctx.modeOf(item.id));
  const cost = $derived(costOf(item, mode));
  const excerpted = $derived(on && mode === "excerpts" && !!item.excerpt);
  const index = $derived(ctx.items.findIndex((i) => i.id === item.id));
  const color = $derived(colorOf(item, index));
  const hot = $derived(ctx.activeId === item.id && on);
  const iconName = $derived(item.type === "chat" ? "chat" : item.type === "doc" ? "doc" : "file");
</script>

<li
  data-slot="context-block-row"
  data-selected={on}
  class={cn("flex flex-wrap items-center gap-x-3 gap-y-1.5 rounded-xl px-2.5 py-2 transition-colors duration-150", hot && "bg-foreground/[0.05]", className)}
  onpointerenter={() => on && (ctx.hoverId = item.id)}
  onpointerleave={() => ctx.hoverId === item.id && (ctx.hoverId = null)}>
  <label class="flex min-w-0 flex-1 cursor-pointer items-center gap-3">
    <input type="checkbox" class="sr-only" checked={on} onchange={() => ctx.toggle(item.id)} />
    <span
      aria-hidden="true"
      class={cn("flex size-4 shrink-0 items-center justify-center rounded-[5px] text-white transition-colors duration-150", !on && "bg-foreground/[0.12]")}
      style:background={on ? color : undefined}>
      <span class={cn("transition-opacity duration-150", on ? "opacity-100" : "opacity-0")}>
        <Icon name="check" weight={3} class="size-2.5" />
      </span>
    </span>
    <span aria-hidden="true" class="flex size-7 shrink-0 items-center justify-center rounded-lg bg-foreground/[0.05] text-muted-foreground max-sm:hidden">
      <Icon name={iconName} class="size-3.5" />
    </span>
    <span class="min-w-0 flex-1">
      <span class={cn("block truncate text-[0.8125rem]", on ? "text-foreground" : "text-foreground/80")}>
        {#if item.type === "file"}<span dir="ltr">{item.name}</span>{:else}{item.name}{/if}
      </span>
      <span class={cn("flex min-w-0 items-center gap-1 truncate text-xs", excerpted ? "text-blue-500" : "text-muted-foreground")}>
        {#if excerpted}<Icon name="sparkle" class="size-3" />{/if}
        <span class="truncate">{excerpted ? (item.excerpt?.note ?? ctx.labels.relevantExcerpts) : item.detail}</span>
      </span>
    </span>
  </label>

  {#if on && item.excerpt}
    <div class="max-sm:order-last max-sm:basis-full max-sm:ps-7">
      <ModeToggle id={item.id} name={item.name} />
    </div>
  {/if}

  <span dir="ltr" class={cn("w-12 shrink-0 text-end font-mono text-xs tabular-nums", on ? "text-foreground" : "text-muted-foreground")}>
    {ctx.format(cost)}
  </span>
</li>
