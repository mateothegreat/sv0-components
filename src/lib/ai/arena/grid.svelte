<script lang="ts">
  import { cn } from "../../utils";
  import type { WithChildren, WithOptionalClass } from "@sv0/components/utils/props";
  import { useArena } from "./context";

  /**
   * One pane per model, in a grid that grows with the model count: each pane is at least 18rem wide,
   * so the grid adds columns as space allows and wraps on phones.
   */
  let { children, class: className }: WithChildren & WithOptionalClass = $props();

  const arena = useArena();
</script>

<div
  data-slot="arena-grid"
  data-count={arena.handlers.length}
  style="grid-template-columns: repeat(auto-fit, minmax(min(100%, 18rem), 1fr));"
  class={cn("grid gap-3", className)}>
  {@render children()}
</div>
