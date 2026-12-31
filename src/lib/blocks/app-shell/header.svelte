<script lang="ts">
  import { cn } from "../../utils";
  import type { WithChildren, WithOptionalClass } from "@sv0/components/utils/props";

  /** Top bar: workspace and document on the left, actions on the right. Wraps on narrow screens. */
  let { children, class: className }: WithChildren & WithOptionalClass = $props();
</script>

<header data-slot="app-shell-header" class={cn("flex flex-wrap items-center justify-between gap-2 border-b px-3 py-1.5", className)}>
  {@render children()}
</header>
