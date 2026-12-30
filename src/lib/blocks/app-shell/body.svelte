<script lang="ts">
  import { cn } from "../../utils";
  import type { WithChildren, WithOptionalClass } from "@sv0/components/utils/props";

  /**
   * Three columns, driven by the width of this block (container queries, not the viewport): the sidebar
   * shows from 32rem, the panel from 56rem. Below 32rem only the main column shows, full width.
   */
  let { children, class: className }: WithChildren & WithOptionalClass = $props();
</script>

<div data-slot="app-shell-body" class="@container flex min-h-0 flex-1">
  <div class={cn("grid h-full w-full min-h-0 grid-cols-1 @lg:grid-cols-[14rem_minmax(0,1fr)] @4xl:grid-cols-[14rem_minmax(0,1fr)_20rem]", className)}>
    {@render children()}
  </div>
</div>
