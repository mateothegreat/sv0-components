<script lang="ts">
  import { cn } from "../../utils";
  import type { WithChildren, WithOptionalClass } from "@sv0/components/utils/props";

  /** Card text. Reads larger in wider cards. */
  let { children, class: className }: WithChildren & WithOptionalClass = $props();
</script>

<div data-slot="content-card-body" class={cn("text-sm leading-7 text-neutral-400 @md:text-base", className)}>{@render children()}</div>
