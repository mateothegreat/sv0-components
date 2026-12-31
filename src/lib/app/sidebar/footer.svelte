<script lang="ts">
  import type { WithChildren, WithOptionalClass } from "@sv0/components/utils/props";
  import type { HTMLAttributes } from "svelte/elements";
  import { cn } from "../../utils";

  /** Pinned to the bottom of the sidebar, such as a user menu. */
  let {
    children,
    class: className,
    ...restProps
  }: WithChildren & WithOptionalClass & HTMLAttributes<HTMLDivElement> = $props();
</script>

<div
  data-slot="app-sidebar-footer"
  class={cn("border-border mt-auto border-t px-2 pt-2", className)}
  {...restProps}>
  {@render children?.()}
</div>
