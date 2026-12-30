<script lang="ts">
  import type { WithChildren, WithOptionalClass } from "@sv0/components/utils/props";
  import { cn } from "../../utils";
  import { clampCount, type ContentSectionOrientation, type ContentSectionVariant } from "./types";

  /**
   * Section with a title, a media block and a body. `variant="split"` lays the parts out on a grid:
   * `horizontal` makes `count` columns, `vertical` makes `count` rows.
   */
  let {
    variant = "split",
    orientation = "horizontal",
    count = 2,
    children,
    class: className
  }: {
    /** Layout variant. @default "split" */
    variant?: ContentSectionVariant;
    /** Columns side by side or rows stacked. @default "horizontal" */
    orientation?: ContentSectionOrientation;
    /** Number of columns (horizontal) or rows (vertical), 1–6. @default 2 */
    count?: number;
  } & WithChildren & WithOptionalClass = $props();

  const tracks = $derived(clampCount(count));
  const horizontal = $derived(orientation === "horizontal");

  // Inline tracks: Tailwind cannot build `repeat(n, …)` from a runtime number.
  const layout = $derived(
    variant === "stacked"
      ? "grid-template-columns: minmax(0, 1fr)"
      : horizontal
        ? `grid-template-columns: repeat(${tracks}, minmax(0, 1fr))`
        : `grid-template-rows: repeat(${tracks}, auto)`
  );
</script>

<section
  data-slot="content-section"
  data-variant={variant}
  data-orientation={orientation}
  style={layout}
  class={cn("grid w-full gap-x-12 gap-y-8 px-6 py-16 md:px-10", className)}>
  {@render children?.()}
</section>
