<script lang="ts">
  import type { WithChildren, WithOptionalClass } from "@sv0/components/utils/props";
  import { cn } from "../../utils";

  /** Body of an item: text, tags, a quote, anything. */
  let { children, class: className }: WithChildren & WithOptionalClass = $props();
</script>

<div data-slot="activity-item-content" class={cn("text-sm leading-6 text-muted-foreground", className)}>
  {@render children?.()}
</div>
