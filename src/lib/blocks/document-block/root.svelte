<script lang="ts">
  import { cn } from "../../utils";
  import type { WithChildren, WithOptionalClass } from "@sv0/components/utils/props";

  /** The document column: a centred card that holds the parts of a brief. */
  let { children, class: className }: WithChildren & WithOptionalClass = $props();
</script>

<article data-slot="document-block" class={cn("mx-auto flex w-full max-w-3xl flex-col gap-8 rounded-2xl border bg-card p-5 sm:p-10", className)}>
  {@render children()}
</article>
