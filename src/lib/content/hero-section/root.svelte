<script lang="ts">
  import type { WithChildren, WithOptionalClass } from "@sv0/components/utils/props";
  import { cn } from "../../utils";

  /** Hero section: content on top, optional media below. */
  let { children, class: className }: WithChildren & WithOptionalClass = $props();
</script>

<section data-slot="hero-section" class={cn("flex w-full flex-col items-center gap-12 px-6 py-24 text-center", className)}>
  {@render children?.()}
</section>
