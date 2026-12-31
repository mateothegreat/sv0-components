<script lang="ts">
  import type { Snippet } from "svelte";
  import type { WithChildren, WithOptionalClass } from "@sv0/components/utils/props";
  import { cn } from "../../utils";

  /**
   * Activity log. Put `ActivityFeed.Item` rows inside; each row is composed from `ItemHeader`,
   * `ItemTitle`, `ItemTime` and `ItemContent`.
   */
  let {
    title,
    actions,
    children,
    class: className
  }: {
    /** Heading above the log. */
    title?: string;
    /** Controls shown at the right of the heading, such as a filter. */
    actions?: Snippet;
  } & WithChildren &
    WithOptionalClass = $props();
</script>

<section data-slot="activity-feed" class={cn("flex w-full flex-col gap-4", className)}>
  {#if title || actions}
    <header class="flex flex-wrap items-center justify-between gap-4">
      {#if title}<h2 class="text-2xl font-semibold tracking-tight">{title}</h2>{/if}
      {#if actions}<div class="flex items-center gap-4">{@render actions()}</div>{/if}
    </header>
  {/if}
  <ol class="flex flex-col">
    {@render children?.()}
  </ol>
</section>
