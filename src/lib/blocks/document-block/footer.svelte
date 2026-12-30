<script lang="ts">
  import { cn } from "../../utils";
  import type { WithOptionalChildren, WithOptionalClass } from "@sv0/components/utils/props";

  /** Bottom line: left content (e.g. open threads) and right content (e.g. last edit). */
  let { left, right, children, class: className }: WithOptionalChildren & WithOptionalClass & {
    /** Left text. */
    left?: string;
    /** Right text. */
    right?: string;
  } = $props();
</script>

<footer data-slot="document-footer" class={cn("flex flex-wrap items-center justify-between gap-3 border-t pt-4 font-mono text-xs text-muted-foreground", className)}>
  <span>{left}</span>
  <span>{right}</span>
  {@render children?.()}
</footer>
