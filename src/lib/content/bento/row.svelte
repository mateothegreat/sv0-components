<script lang="ts">
  import { cn } from "../../utils";
  import type { WithChildren, WithOptionalClass } from "@sv0/components/utils/props";

  /**
   * One line of `Bento.Box`es. Side by side from `sm` up; stacked below. Boxes share the row
   * width in proportion to their `span`.
   */
  let { children, class: className }: WithChildren & WithOptionalClass = $props();
</script>

<div data-slot="bento-row" class={cn("flex w-full flex-col gap-4 sm:flex-row sm:flex-wrap", className)}>
  {@render children()}
</div>
