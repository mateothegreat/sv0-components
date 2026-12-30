<script lang="ts">
  import { cn } from "../../utils";
  import type { WithOptionalClass } from "@sv0/components/utils/props";

  /** Round avatar with the author's initials. */
  let {
    initials,
    class: className
  }: WithOptionalClass & {
    /** Up to two letters, e.g. "LV". */
    initials: string;
  } = $props();
</script>

<span
  data-slot="content-author-avatar"
  aria-hidden="true"
  class={cn("grid size-14 shrink-0 place-items-center rounded-full border border-white/10 bg-neutral-800 font-mono text-sm font-medium text-neutral-400", className)}>{initials}</span>
