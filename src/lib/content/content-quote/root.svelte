<script lang="ts">
  import { cn } from "../../utils";
  import type { WithChildren, WithOptionalClass } from "@sv0/components/utils/props";

  /** Pull-quote block framed by hairline rules. Holds `ContentQuote.Text` and `ContentQuote.Cite`. */
  let { children, class: className }: WithChildren & WithOptionalClass = $props();
</script>

<figure data-slot="content-quote" class={cn("flex w-full flex-col gap-6 border-y border-border py-12 sm:py-16", className)}>
  {@render children()}
</figure>
