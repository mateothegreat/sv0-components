<script lang="ts">
  import { cn } from "../../utils";
  import type { WithChildren, WithOptionalClass } from "@sv0/components/utils/props";

  /** Stack of `Bento.Row`s, one under another. */
  let { children, class: className }: WithChildren & WithOptionalClass = $props();
</script>

<div data-slot="bento" class={cn("flex w-full flex-col gap-4", className)}>
  {@render children()}
</div>
