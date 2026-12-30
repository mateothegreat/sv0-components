<script lang="ts">
  import type { WithChildren, WithOptionalClass } from "@sv0/components/utils/props";
  import { cn } from "../../utils";

  /** Card around a timeline. Put a `Timeline.Items` list inside. */
  let { children, class: className }: WithChildren & WithOptionalClass = $props();
</script>

<div data-slot="timeline" class={cn("w-full max-w-md rounded-lg border p-5", className)}>
  {@render children?.()}
</div>
