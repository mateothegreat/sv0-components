<script lang="ts">
  import { cn } from "../../../utils";
  import type { WithChildren, WithOptionalClass } from "@sv0/components/utils/props";

  /** Lead story text beside the image: meta line, headline and summary. Put the markup inside. */
  let { children, class: className }: WithChildren & WithOptionalClass = $props();
</script>

<div data-slot="blog-magazine-callout" class={cn("flex flex-col gap-4", className)}>
  {@render children()}
</div>
