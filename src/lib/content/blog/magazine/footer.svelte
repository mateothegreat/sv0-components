<script lang="ts">
  import { cn } from "../../../utils";
  import type { WithChildren, WithOptionalClass } from "@sv0/components/utils/props";

  /** Row of `BlogMagazine.Card`s. Three across from `md`, one per line on phones. */
  let { children, class: className }: WithChildren & WithOptionalClass = $props();
</script>

<div data-slot="blog-magazine-footer" class={cn("grid gap-10 md:grid-cols-3 md:gap-8", className)}>
  {@render children()}
</div>
