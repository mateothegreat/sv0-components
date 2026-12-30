<script lang="ts">
  import type { WithChildren, WithOptionalClass } from "@sv0/components/utils/props";
  import { cn } from "../../utils";

  /**
   * Screenshot or visual below the content. `framed` adds a border, radius and shadow.
   */
  let {
    variant = "bare",
    children,
    class: className
  }: { variant?: "bare" | "framed" } & WithChildren & WithOptionalClass = $props();
</script>

<div
  data-slot="hero-section-media"
  data-variant={variant}
  class={cn(
    "w-full max-w-5xl overflow-hidden [&>img]:size-full [&>img]:object-cover",
    variant === "framed" && "rounded-2xl border border-zinc-200 bg-zinc-50 shadow-2xl",
    className
  )}>
  {@render children?.()}
</div>
