<script lang="ts">
  import { cn } from "../../../utils";
  import type { WithChildren, WithOptionalClass } from "@sv0/components/utils/props";

  /** The featured story: an `Image` beside a `Callout`. Stacks on phones. */
  let { children, class: className }: WithChildren & WithOptionalClass = $props();
</script>

<div data-slot="blog-magazine-row" class={cn("grid items-center gap-8 border-b border-border pb-12 md:grid-cols-[1fr_1.2fr] md:gap-12", className)}>
  {@render children()}
</div>
