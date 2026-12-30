<script lang="ts">
  import { cn } from "../../../utils";
  import { iconPaths, type IconName } from "../icon-paths";
  import type { WithOptionalClass } from "@sv0/components/utils/props";

  /** Line icon from the block's icon set. Decorative: hidden from assistive tech. */
  let { name, weight = 2, class: className }: WithOptionalClass & {
    /** Which icon to draw. */
    name: IconName;
    /** Stroke width. @default 2 */
    weight?: number;
  } = $props();
</script>

<svg
  class={cn("size-4 shrink-0", className)}
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width={weight}
  stroke-linecap="round"
  stroke-linejoin="round"
  aria-hidden="true">
  <path d={iconPaths[name]} />
</svg>
