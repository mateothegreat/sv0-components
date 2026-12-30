<script lang="ts">
  import { cn } from "../../utils";
  import type { WithChildren, WithOptionalClass } from "@sv0/components/utils/props";

  /** The quotation itself, set large. */
  let { children, class: className }: WithChildren & WithOptionalClass = $props();
</script>

<blockquote data-slot="content-quote-text" class={cn("max-w-3xl text-2xl leading-[1.6] font-medium tracking-tight text-foreground sm:text-3xl", className)}>
  <p>{@render children()}</p>
</blockquote>
