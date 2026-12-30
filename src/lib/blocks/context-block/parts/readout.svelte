<script lang="ts">
  import { cn } from "../../../utils";
  import { useContextBlock } from "../context";
  import type { WithOptionalClass } from "@sv0/components/utils/props";

  /** Big token count of the window, with the limit and the percentage. */
  let { class: className }: WithOptionalClass = $props();

  const ctx = useContextBlock();
</script>

<div data-slot="context-block-readout" class={cn("mb-3 flex items-end justify-between gap-3 px-2 pt-2", className)}>
  <p class="flex items-baseline gap-1.5">
    <span
      dir="ltr"
      class={cn(
        "font-mono text-[1.75rem] leading-none font-medium tracking-tight transition-colors duration-200",
        ctx.over && "text-red-500"
      )}>{ctx.format(ctx.used)}</span>
    <span class="text-[0.8125rem] text-muted-foreground">/ {ctx.format(ctx.limit)} tokens</span>
  </p>
  <span dir="ltr" class={cn("font-mono text-xs tabular-nums", ctx.over ? "text-red-500" : "text-muted-foreground")}>{ctx.percent}%</span>
</div>
