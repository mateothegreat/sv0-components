<script lang="ts">
  import type { WithChildren, WithOptionalClass } from "@sv0/components/utils/props";
  import { cn } from "../../utils";

  /**
   * Responsive grid of `ContentGrid.Item` cells: one column on small screens, growing with `columns`.
   */
  let {
    columns = 3,
    children,
    class: className
  }: {
    /** Columns from the `lg` breakpoint up. Two columns from `sm`. @default 3 */
    columns?: 2 | 3 | 4;
  } & WithChildren & WithOptionalClass = $props();

  const grid = $derived(
    columns === 2 ? "sm:grid-cols-2" : columns === 4 ? "sm:grid-cols-2 xl:grid-cols-4" : "sm:grid-cols-2 lg:grid-cols-3"
  );
</script>

<div data-slot="content-grid" class={cn("grid gap-x-8 gap-y-12", grid, className)}>
  {@render children?.()}
</div>
