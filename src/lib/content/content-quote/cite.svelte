<script lang="ts">
  import { cn } from "../../utils";
  import type { WithChildren, WithOptionalClass } from "@sv0/components/utils/props";

  /** Attribution, after a short rule. */
  let { children, class: className }: WithChildren & WithOptionalClass = $props();
</script>

<!-- figcaption is only valid inside a figure; ContentQuote.Root supplies that figure. -->
<!-- svelte-ignore a11y_figcaption_parent -->
<figcaption data-slot="content-quote-cite" class={cn("flex items-center gap-4 font-mono text-sm text-muted-foreground", className)}>
  <span class="h-px w-12 bg-border" aria-hidden="true"></span>
  <span>{@render children()}</span>
</figcaption>
