<script lang="ts">
  import { cn } from "../../../utils";
  import type { WithChildren, WithOptionalClass } from "@sv0/components/utils/props";

  /**
   * Short post in the footer row. `title` is the headline, `footer` the date line under it.
   * Children sit between them, for a summary or meta line.
   */
  let {
    title,
    footer,
    children,
    class: className
  }: WithChildren & WithOptionalClass & {
    /** Headline of the post. */
    title: string;
    /** Date or other line shown at the bottom, in mono. */
    footer?: string;
  } = $props();
</script>

<article data-slot="blog-magazine-card" class={cn("flex flex-col gap-3", className)}>
  <h3 class="text-lg leading-snug font-medium text-foreground">{title}</h3>
  {#if children}
    <div class="text-sm text-muted-foreground">{@render children()}</div>
  {/if}
  {#if footer}
    <p class="mt-auto pt-2 font-mono text-xs text-muted-foreground">{footer}</p>
  {/if}
</article>
