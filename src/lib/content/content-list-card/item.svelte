<script lang="ts">
  import { cn } from "../../utils";
  import type { WithChildren, WithOptionalClass } from "@sv0/components/utils/props";

  /**
   * One numbered line. The number is shown in a dark circle; `index` is 1-based and is set by the caller.
   */
  let {
    index,
    children,
    class: className
  }: WithChildren & WithOptionalClass & {
    /** 1-based position shown in the circle. */
    index: number;
  } = $props();
</script>

<li data-slot="content-list-card-item" class={cn("flex items-center gap-5", className)}>
  <span
    data-slot="content-list-card-number"
    class="grid size-8 shrink-0 place-items-center rounded-full bg-muted font-mono text-xs text-muted-foreground"
    aria-hidden="true">{index}</span>
  <span class="text-base leading-7 text-foreground sm:text-lg">{@render children()}</span>
</li>
