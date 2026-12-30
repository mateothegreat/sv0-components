<script lang="ts">
  import { cn } from "../../utils";
  import type { WithChildren, WithOptionalClass } from "@sv0/components/utils/props";

  /** Row of `ContentAuthorCard.Link`s. */
  let { children, class: className }: WithChildren & WithOptionalClass = $props();
</script>

<ul data-slot="content-author-links" class={cn("flex flex-wrap items-center gap-4 pt-1", className)}>
  {@render children()}
</ul>
