<script lang="ts">
  import { cn } from "../../utils";
  import type { WithChildren, WithOptionalClass } from "@sv0/components/utils/props";

  /** Numbered section: index, heading, then its content. */
  let { index, title, children, class: className }: WithChildren & WithOptionalClass & {
    /** Two-digit index shown before the heading, e.g. "01". */
    index: string;
    /** Section heading. */
    title: string;
  } = $props();
</script>

<section data-slot="document-section" class={cn("flex flex-col gap-4", className)}>
  <h2 class="flex items-baseline gap-3 text-xl font-semibold tracking-tight text-foreground">
    <span class="font-mono text-xs text-muted-foreground">{index}</span>
    {title}
  </h2>
  {@render children()}
</section>
