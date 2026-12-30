<script lang="ts">
  import type { WithChildren, WithOptionalClass } from "@sv0/components/utils/props";
  import { cn } from "../../utils";

  /** Ordered list of `Timeline.Item`. Each item decides whether its line to the next one is shown. */
  let { children, class: className }: WithChildren & WithOptionalClass = $props();
</script>

<ol data-slot="timeline-items" class={cn("flex flex-col gap-5", className)}>
  {@render children?.()}
</ol>
