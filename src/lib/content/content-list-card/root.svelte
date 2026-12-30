<script lang="ts">
  import { ContentCard } from "../content-card";
  import type { WithChildren, WithOptionalClass } from "@sv0/components/utils/props";

  /** Card with a label and a numbered list. Built on `ContentCard.Root`. */
  let { children, class: className }: WithChildren & WithOptionalClass = $props();
</script>

<ContentCard.Root data-slot="content-list-card" class={className}>
  {@render children()}
</ContentCard.Root>
