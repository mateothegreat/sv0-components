<script lang="ts">
  import { cn } from "../../utils";
  import type { WithChildren, WithOptionalClass } from "@sv0/components/utils/props";

  /** Body text. */
  let { children, class: className }: WithChildren & WithOptionalClass = $props();
</script>

<p data-slot="document-paragraph" class={cn("text-[0.95rem] leading-7 text-foreground/85", className)}>{@render children()}</p>
