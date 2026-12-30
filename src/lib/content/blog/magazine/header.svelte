<script lang="ts">
  import { cn } from "../../../utils";
  import type { WithChildren, WithOptionalClass } from "@sv0/components/utils/props";

  /** Title on the left and a link or action on the right, split with flex `justify-between`. */
  let { children, class: className }: WithChildren & WithOptionalClass = $props();
</script>

<header data-slot="blog-magazine-header" class={cn("flex items-center justify-between gap-4 border-b border-border pb-6", className)}>
  {@render children()}
</header>
