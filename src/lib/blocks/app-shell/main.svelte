<script lang="ts">
  import { cn } from "../../utils";
  import type { WithChildren, WithOptionalClass } from "@sv0/components/utils/props";

  /** Middle column. Scrolls on its own. Put a `DocumentBlock.Root` here. */
  let { children, class: className }: WithChildren & WithOptionalClass = $props();
</script>

<main data-slot="app-shell-main" class={cn("min-h-0 min-w-0 overflow-y-auto p-2.5 sm:p-3", className)}>
  {@render children()}
</main>
