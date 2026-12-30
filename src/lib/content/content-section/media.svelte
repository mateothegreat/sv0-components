<script lang="ts">
  import type { WithChildren, WithOptionalClass } from "@sv0/components/utils/props";
  import { cn } from "../../utils";

  /** Image or other visual, in a rounded frame. */
  let { children, class: className }: WithChildren & WithOptionalClass = $props();
</script>

<div data-slot="content-section-media" class={cn("overflow-hidden rounded-2xl border border-zinc-200 bg-zinc-50 [&>img]:size-full [&>img]:object-cover", className)}>
  {@render children?.()}
</div>
