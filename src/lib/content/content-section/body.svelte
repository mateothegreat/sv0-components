<script lang="ts">
  import type { WithChildren, WithOptionalClass } from "@sv0/components/utils/props";
  import { cn } from "../../utils";

  /** Supporting copy. Put paragraphs or a list inside. */
  let { children, class: className }: WithChildren & WithOptionalClass = $props();
</script>

<div data-slot="content-section-body" class={cn("flex flex-col gap-4 text-base leading-relaxed text-zinc-600", className)}>
  {@render children?.()}
</div>
