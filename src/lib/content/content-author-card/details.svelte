<script lang="ts">
  import { cn } from "../../utils";
  import type { WithChildren, WithOptionalClass } from "@sv0/components/utils/props";

  /** Label, name, bio and links stacked in the middle column. */
  let { children, class: className }: WithChildren & WithOptionalClass = $props();
</script>

<div data-slot="content-author-details" class={cn("flex min-w-0 flex-1 flex-col gap-2", className)}>
  {@render children()}
</div>
