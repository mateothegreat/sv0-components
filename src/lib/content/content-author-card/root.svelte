<script lang="ts">
  import { cn } from "../../utils";
  import { ContentCard } from "../content-card";
  import type { WithChildren, WithOptionalClass } from "@sv0/components/utils/props";

  /** Card that shows who wrote a piece. Built on `ContentCard.Root`; lays out its parts in a row. */
  let { children, class: className }: WithChildren & WithOptionalClass = $props();
</script>

<ContentCard.Root data-slot="content-author-card" class={cn("flex items-start gap-5", className)}>
  {@render children()}
</ContentCard.Root>
