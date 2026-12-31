<script lang="ts">
  import type { Snippet } from "svelte";
  import type { WithChildren, WithOptionalClass } from "@sv0/components/utils/props";
  import { cn } from "../../utils";

  /** One row of the log. Compose it from `ItemHeader` and `ItemContent`. */
  let {
    marker,
    last = false,
    children,
    class: className
  }: {
    /** Custom marker for the row, such as an avatar or a status glyph. Defaults to a dot. */
    marker?: Snippet;
    /** Hides the line that joins this row to the next. @default false */
    last?: boolean;
  } & WithChildren &
    WithOptionalClass = $props();
</script>

<li data-slot="activity-item" class={cn("grid grid-cols-[2rem_1fr] gap-x-4", className)}>
  <div class="relative flex flex-col items-center">
    <span data-slot="activity-marker" class="flex size-8 shrink-0 items-center justify-center" aria-hidden="true">
      {#if marker}
        {@render marker()}
      {:else}
        <span class="size-2.5 rounded-full bg-primary"></span>
      {/if}
    </span>
    {#if !last}
      <span class="mt-1 w-px flex-1 bg-border" aria-hidden="true"></span>
    {/if}
  </div>
  <div class="flex min-w-0 flex-col gap-2 pb-6">
    {@render children?.()}
  </div>
</li>
