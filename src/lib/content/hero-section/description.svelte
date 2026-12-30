<script lang="ts">
  import type { WithChildren, WithOptionalClass } from "@sv0/components/utils/props";
  import { cn } from "../../utils";

  /** Supporting text under the title. */
  let { children, class: className }: WithChildren & WithOptionalClass = $props();
</script>

<p data-slot="hero-section-description" class={cn("max-w-2xl text-lg leading-relaxed text-zinc-500", className)}>
  {@render children?.()}
</p>
