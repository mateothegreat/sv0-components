<script lang="ts">
  import type { WithChildren, WithOptionalClass } from "@sv0/components/utils/props";
  import type { HTMLButtonAttributes } from "svelte/elements";
  import { cn } from "../../utils";

  /**
   * Primary navigation entry: an icon and a label, such as "New Chat".
   */
  let {
    children,
    class: className,
    ...restProps
  }: WithChildren & WithOptionalClass & HTMLButtonAttributes = $props();
</script>

<button
  type="button"
  data-slot="app-sidebar-main-item"
  class={cn(
    "hover:bg-sidebar-accent hover:text-sidebar-accent-foreground flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left text-sm transition-colors",
    className
  )}
  {...restProps}>
  {@render children?.()}
</button>
