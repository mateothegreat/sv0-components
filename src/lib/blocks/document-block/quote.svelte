<script lang="ts">
  import { cn } from "../../utils";
  import type { WithChildren, WithOptionalClass } from "@sv0/components/utils/props";

  /** Pull quote with an attribution line. */
  let { cite, children, class: className }: WithChildren & WithOptionalClass & {
    /** Who said it, e.g. "Nadia Okafor, GM at Meridian". */
    cite?: string;
  } = $props();
</script>

<blockquote data-slot="document-quote" class={cn("flex flex-col gap-3 border-l-2 border-foreground/20 ps-5 text-[1.05rem] text-foreground/90 italic", className)}>
  <p>{@render children()}</p>
  {#if cite}<footer class="text-sm text-muted-foreground not-italic">— {cite}</footer>{/if}
</blockquote>
