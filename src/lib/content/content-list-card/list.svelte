<script lang="ts">
  import { cn } from "../../utils";
  import type { WithChildren, WithOptionalClass } from "@sv0/components/utils/props";

  /** Ordered list of `ContentListCard.Item`s. Items are numbered from 1. */
  let { children, class: className }: WithChildren & WithOptionalClass = $props();
</script>

<ol data-slot="content-list-card-list" class={cn("flex flex-col gap-5", className)}>
  {@render children()}
</ol>
