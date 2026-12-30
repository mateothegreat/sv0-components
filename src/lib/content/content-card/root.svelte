<script lang="ts">
  import { cn } from "../../utils";
  import type { WithChildren, WithOptionalClass } from "@sv0/components/utils/props";
  import type { HTMLAttributes } from "svelte/elements";

  /**
   * Base card. It is a container query root, so its padding and content respond to the width it is
   * given, not the viewport. Other card blocks build on it and pass their own `data-slot` and layout
   * classes.
   */
  let {
    children,
    class: className,
    ...rest
  }: WithChildren & WithOptionalClass & Omit<HTMLAttributes<HTMLElement>, "class" | "children"> = $props();
</script>

<section
  data-slot="content-card"
  {...rest}
  class={cn("@container w-full min-w-0 rounded-2xl border border-white/10 bg-neutral-900 p-5 @md:p-8", className)}>
  {@render children()}
</section>
