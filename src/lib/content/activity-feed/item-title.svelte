<script lang="ts">
  import type { WithChildren, WithOptionalClass } from "@sv0/components/utils/props";
  import { cn } from "../../utils";

  /** Title of an item. */
  let { children, class: className }: WithChildren & WithOptionalClass = $props();
</script>

<p data-slot="activity-item-title" class={cn("min-w-0 flex-1 text-sm font-medium", className)}>
  {@render children?.()}
</p>
