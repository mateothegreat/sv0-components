<script lang="ts">
  import type { WithChildren, WithOptionalClass } from "@sv0/components/utils/props";
  import { cn } from "../../utils";

  /** When the item happened, such as "5 hrs ago". Pass a `datetime` for machine-readable time. */
  let {
    datetime,
    children,
    class: className
  }: {
    /** ISO date string for the `datetime` attribute. */
    datetime?: string;
  } & WithChildren &
    WithOptionalClass = $props();
</script>

<time data-slot="activity-item-time" {datetime} class={cn("text-xs whitespace-nowrap text-muted-foreground", className)}>
  {@render children?.()}
</time>
