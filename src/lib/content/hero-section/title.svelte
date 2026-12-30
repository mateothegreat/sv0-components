<script lang="ts">
  import type { WithChildren, WithOptionalClass } from "@sv0/components/utils/props";
  import { cn } from "../../utils";

  /** Main heading of the hero. */
  let { children, class: className }: WithChildren & WithOptionalClass = $props();
</script>

<h1 data-slot="hero-section-title" class={cn("text-4xl font-semibold tracking-tight text-zinc-900 md:text-6xl", className)}>
  {@render children?.()}
</h1>
