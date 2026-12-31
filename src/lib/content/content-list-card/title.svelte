<script lang="ts">
  import { cn } from "../../utils";
  import type { WithChildren, WithOptionalClass } from "@sv0/components/utils/props";

  /** Small uppercase label above the list, e.g. "Key takeaways". */
  let { children, class: className }: WithChildren & WithOptionalClass = $props();
</script>

<h3 data-slot="content-list-card-title" class={cn("mb-6 font-mono text-xs tracking-widest text-muted-foreground uppercase", className)}>
  {@render children()}
</h3>
