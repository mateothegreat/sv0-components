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
  class={cn("grid size-14 shrink-0 place-items-center rounded-full border border-border bg-muted font-mono text-sm font-medium text-muted-foreground", className)}>{initials}</span>
