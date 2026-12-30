<script lang="ts">
  import { cn } from "../../utils";
  import type { Snippet } from "svelte";
  import type { WithOptionalChildren, WithOptionalClass } from "@sv0/components/utils/props";

  /**
   * One cell in a `Bento.Row`. Its width is `span` divided by the total `span` of its row,
   * so the other boxes in the row adjust when one is added or removed.
   */
  let {
    span = 1,
    icon,
    title,
    description,
    children,
    class: className
  }: {
    /** Relative width within the row. A box with span 2 is twice as wide as one with span 1. @default 1 */
    span?: number;
    /** Icon snippet, shown above the title. */
    icon?: Snippet;
    /** Heading of the box. */
    title?: string;
    /** Short text under the title. */
    description?: string;
  } & WithOptionalChildren & WithOptionalClass = $props();

  /**
   * Weights below 1 would collapse the box, so they are clamped.
   * From `sm`, a row wraps onto a new line rather than squeezing a box below 14rem.
   */
  const weight = $derived(Math.max(1, span));
</script>

<div
  data-slot="bento-box"
  data-span={weight}
  style:flex-grow={weight}
  class={cn("min-w-0 break-words rounded-xl border border-border/60 bg-card p-5 sm:basis-0 sm:min-w-56 sm:p-6", className)}>
  {#if icon}
    <div class="size-5 text-foreground" data-slot="bento-box-icon">{@render icon()}</div>
  {/if}
  {#if title}
    <h3 class="mt-4 text-sm font-medium text-foreground">{title}</h3>
  {/if}
  {#if description}
    <p class="mt-1.5 text-sm text-muted-foreground">{description}</p>
  {/if}
  {@render children?.()}
</div>
