<script lang="ts">
  import type { WithChildren, WithOptionalClass } from "@sv0/components/utils/props";
  import { cn } from "../../utils";

  /** Section heading. Spans every column so it sits above the media and body. */
  let { children, class: className }: WithChildren & WithOptionalClass = $props();
</script>

<h2 data-slot="content-section-title" class={cn("col-span-full text-3xl font-semibold tracking-tight text-zinc-900 md:text-4xl", className)}>
  {@render children?.()}
</h2>
