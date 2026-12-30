<script lang="ts">
  import type { WithChildren, WithOptionalClass } from "@sv0/components/utils/props";
  import { cn } from "../../utils";

  /** Row of `HeroSection.Action` buttons or links. */
  let { children, class: className }: WithChildren & WithOptionalClass = $props();
</script>

<div data-slot="hero-section-actions" class={cn("flex flex-wrap items-center justify-center gap-3", className)}>
  {@render children?.()}
</div>
