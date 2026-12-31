<script lang="ts">
  import { cn } from "../../utils";
  import type { WithChildren, WithOptionalClass } from "@sv0/components/utils/props";

  /** Left column: outline, navigation, metadata. Shown from 32rem of block width. */
  let { children, class: className }: WithChildren & WithOptionalClass = $props();
</script>

<aside data-slot="app-shell-sidebar" class={cn("hidden min-h-0 flex-col gap-3 overflow-y-auto border-r p-2.5 @lg:flex", className)}>
  {@render children()}
</aside>
