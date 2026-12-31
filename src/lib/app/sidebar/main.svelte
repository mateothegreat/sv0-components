<script lang="ts">
  import type { WithChildren, WithOptionalClass } from "@sv0/components/utils/props";
  import type { HTMLAttributes } from "svelte/elements";
  import { cn } from "../../utils";

  /** Primary navigation block: a stack of `MainItem` buttons. */
  let {
    children,
    class: className,
    ...restProps
  }: WithChildren & WithOptionalClass & HTMLAttributes<HTMLElement> = $props();
</script>

<nav data-slot="app-sidebar-main" class={cn("flex flex-col gap-1 px-2", className)} {...restProps}>
  {@render children?.()}
</nav>
