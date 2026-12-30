<script lang="ts">
  import { cn } from "../../../utils";
  import type { WithChildren, WithOptionalClass } from "@sv0/components/utils/props";

  /** Magazine-style blog index: a `Header`, a featured `Row`, and a `Footer` of cards. */
  let { children, class: className }: WithChildren & WithOptionalClass = $props();
</script>

<section data-slot="blog-magazine" class={cn("mx-auto flex w-full max-w-5xl flex-col gap-10 px-6 py-12 sm:py-16", className)}>
  {@render children()}
</section>
