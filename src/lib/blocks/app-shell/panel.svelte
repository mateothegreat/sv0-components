<script lang="ts">
  import { cn } from "../../utils";
  import type { WithChildren, WithOptionalClass } from "@sv0/components/utils/props";

  /** Right column: comments, threads, activity. Shown from 56rem of block width. */
  let { children, class: className }: WithChildren & WithOptionalClass = $props();
</script>

<aside data-slot="app-shell-panel" class={cn("hidden min-h-0 flex-col overflow-y-auto border-l @4xl:flex", className)}>
  {@render children()}
</aside>
