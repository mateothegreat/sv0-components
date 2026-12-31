<script lang="ts">
  import type { WithChildren, WithOptionalClass } from "@sv0/components/utils/props";
  import { cn } from "../../utils";

  /** Row across the top of an item: the title on the left, the time on the right. */
  let { children, class: className }: WithChildren & WithOptionalClass = $props();
</script>

<div data-slot="activity-item-header" class={cn("flex flex-wrap items-center justify-between gap-x-4 gap-y-1", className)}>
  {@render children?.()}
</div>
