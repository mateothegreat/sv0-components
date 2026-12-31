<script lang="ts">
  import { cn } from "../../utils";
  import type { WithChildren, WithOptionalClass } from "@sv0/components/utils/props";

  /** Full-height application frame: header on top, body below. */
  let { children, class: className }: WithChildren & WithOptionalClass = $props();
</script>

<div data-slot="app-shell" class={cn("flex h-full min-h-[30rem] w-full flex-col overflow-hidden rounded-2xl border bg-background", className)}>
  {@render children()}
</div>
