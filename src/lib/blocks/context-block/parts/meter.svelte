<script lang="ts">
  import { cn } from "../../../utils";
  import { onMount } from "svelte";
  import { useContextBlock } from "../context";
  import { clipFor } from "../math";
  import type { WithOptionalClass } from "@sv0/components/utils/props";

  /**
   * The window bar. Each picked source is a coloured stretch; the reserved part is grey;
   * past the limit the overflow is hatched and the limit marked. Hovering a stretch previews it.
   */
  let { class: className }: WithOptionalClass = $props();

  const ctx = useContextBlock();
  /** Measured track width, px. Clip paths are computed from it. */
  let width = $state(0);
  let track: HTMLDivElement | undefined = $state();

  /** Reads the track width. Runs on mount and on window resize, so no ResizeObserver is needed. */
  const measure = () => {
    width = track ? track.getBoundingClientRect().width : 0;
  };

  onMount(() => {
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  });

  const reserved = $derived(ctx.reserved?.tokens ?? 0);
  const limitPx = $derived(ctx.domain > 0 ? (ctx.limit / ctx.domain) * width : 0);
  const dimmed = $derived(ctx.activeId !== null && ctx.hoverId !== null);
</script>

<div
  bind:this={track}
  dir="ltr"
  role="meter"
  aria-label={ctx.labels.meterAria}
  aria-valuemin={0}
  aria-valuemax={ctx.limit}
  aria-valuenow={ctx.used}
  aria-valuetext={`${ctx.format(ctx.used)} of ${ctx.format(ctx.limit)} tokens (${ctx.percent}%)`}
  class={cn("relative mx-2 h-3 rounded-[4px] bg-foreground/[0.07]", className)}
  onpointerleave={() => (ctx.hoverId = null)}>
  {#if reserved > 0}
      <div
        aria-hidden="true"
        class="absolute inset-0 bg-foreground/25 transition-[clip-path,opacity] duration-300 ease-out motion-reduce:transition-none"
        style:clip-path={clipFor(0, reserved, ctx.domain, width)}
        style:opacity={dimmed ? 0.4 : 1}></div>
    {/if}
    {#each ctx.layout.segments as seg (seg.id)}
      <div
        aria-hidden="true"
        class="absolute inset-0 transition-[clip-path,opacity] duration-300 ease-out motion-reduce:transition-none"
        style:background={seg.color}
        style:clip-path={clipFor(seg.start, seg.end, ctx.domain, width)}
        style:opacity={dimmed && ctx.hoverId !== seg.id ? 0.35 : 1}
        onpointerenter={() => (ctx.hoverId = seg.id)}></div>
    {/each}
    {#if ctx.over}
      <div
        aria-hidden="true"
        class="pointer-events-none absolute inset-y-0 right-0 rounded-r-[4px] bg-[repeating-linear-gradient(135deg,rgb(239_68_68)_0_2px,transparent_2px_5px)] opacity-90"
        style:left={`${limitPx}px`}></div>
    {/if}
    <span
      aria-hidden="true"
      class={cn(
        "absolute -top-1 -bottom-1 w-0.5 rounded-full bg-foreground transition-opacity duration-300",
        ctx.over ? "opacity-100" : "opacity-0"
      )}
      style:left={`${limitPx - 1}px`}></span>
</div>
