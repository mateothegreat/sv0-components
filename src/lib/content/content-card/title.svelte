<script lang="ts">
  import { cn } from "../../utils";
  import type { WithChildren, WithOptionalClass } from "@sv0/components/utils/props";

  /** Card heading. Scales up on wider cards. */
  let { children, class: className }: WithChildren & WithOptionalClass = $props();
</script>

<h3 data-slot="content-card-title" class={cn("text-lg font-semibold text-foreground @md:text-xl", className)}>{@render children()}</h3>
