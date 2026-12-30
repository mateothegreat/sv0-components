<script lang="ts">
  import { cn } from "../../../utils";
  import { useContextBlock } from "../context";
  import { segmentPercentOf } from "../math";
  import Icon from "./icon.svelte";
  import type { WithOptionalClass } from "@sv0/components/utils/props";

  /**
   * Line under the bar. Shows the hovered source, else the overflow warning, else what is left.
   */
  let { class: className }: WithOptionalClass = $props();

  const ctx = useContextBlock();
  const seg = $derived(ctx.readoutSegment);
  const item = $derived(seg ? ctx.items.find((i) => i.id === seg.id) : undefined);
  const left = $derived(Math.max(0, ctx.limit - ctx.used));
</script>

<div data-slot="context-block-status" aria-live="polite" class={cn("mx-2 mt-2.5 flex h-4 min-w-0 items-center gap-1.5 text-xs", className)}>
  {#if seg && item}
    <span aria-hidden="true" class="size-2 shrink-0 rounded-[2px]" style:background={seg.color}></span>
    <span class="min-w-0 truncate">{item.name}</span>
    <span dir="ltr" class="shrink-0 font-mono text-muted-foreground tabular-nums">
      {ctx.format(seg.tokens)} · {segmentPercentOf(seg.tokens, ctx.limit)}%
    </span>
  {:else if ctx.over}
    <span class="flex items-center gap-1.5 text-red-500">
      <Icon name="warning" class="size-3.5" />
      {ctx.labels.overWindowPrefix} {ctx.format(ctx.used - ctx.limit)} tokens
    </span>
  {:else}
    <span class="text-muted-foreground">
      {#if ctx.reserved}
        <span aria-hidden="true" class="me-1 inline-block size-2 rounded-[2px] bg-foreground/25"></span>
        {ctx.reserved.label} <span dir="ltr" class="font-mono tabular-nums">{ctx.format(ctx.reserved.tokens)}</span> ·
      {/if}
      <span dir="ltr" class="font-mono tabular-nums">{ctx.format(left)}</span> {ctx.labels.leftForAnswer}
    </span>
  {/if}
</div>
