<script lang="ts">
  import type { Snippet } from "svelte";
  import type { WithChildren, WithOptionalClass } from "@sv0/components/utils/props";
  import type { HTMLButtonAttributes } from "svelte/elements";
  import { cn } from "../../utils";

  /**
   * One clickable row in the content section, such as a recent chat. `right` renders at the end.
   *
   * @prop item - Identifier passed to `onclick`. Defaults to an empty string.
   * @prop onclick - Called with `item` when the row is clicked.
   * @prop right - Optional trailing content, such as a count.
   */
  let {
    item = "",
    onclick,
    right,
    children,
    class: className,
    ...restProps
  }: {
    item?: string;
    onclick?: (item: string) => void;
    right?: Snippet;
  } & WithChildren &
    WithOptionalClass &
    HTMLButtonAttributes = $props();
</script>

<button
  type="button"
  data-slot="app-sidebar-row"
  data-item={item}
  onclick={() => onclick?.(item)}
  class={cn(
    "hover:bg-sidebar-accent hover:text-sidebar-accent-foreground flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left text-sm transition-colors",
    className
  )}
  {...restProps}>
  <span class="min-w-0 flex-1 truncate">{@render children?.()}</span>
  {#if right}
    <span data-slot="app-sidebar-row-right" class="text-muted-foreground shrink-0 text-xs tabular-nums">
      {@render right()}
    </span>
  {/if}
</button>
