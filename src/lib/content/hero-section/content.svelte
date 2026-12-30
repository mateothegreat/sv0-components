<script lang="ts">
  import type { WithChildren, WithOptionalClass } from "@sv0/components/utils/props";
  import { cn } from "../../utils";

  /** Column holding the announcement, title, description and actions. */
  let { children, class: className }: WithChildren & WithOptionalClass = $props();
</script>

<div data-slot="hero-section-content" class={cn("flex max-w-3xl flex-col items-center gap-6", className)}>
  {@render children?.()}
</div>
