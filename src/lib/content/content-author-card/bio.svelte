<script lang="ts">
  import { cn } from "../../utils";
  import type { WithChildren, WithOptionalClass } from "@sv0/components/utils/props";

  /** Short description of the author. */
  let { children, class: className }: WithChildren & WithOptionalClass = $props();
</script>

<p data-slot="content-author-bio" class={cn("text-sm leading-7 text-muted-foreground sm:text-base", className)}>{@render children()}</p>
