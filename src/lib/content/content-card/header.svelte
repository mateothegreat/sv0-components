<script lang="ts">
  import { cn } from "../../utils";
  import type { WithOptionalClass } from "@sv0/components/utils/props";
  import type { Snippet } from "svelte";

  /** Icon and small uppercase label row at the top of the card. Either part is optional. */
  let {
    eyebrow,
    icon,
    class: className
  }: WithOptionalClass & {
    /** Small uppercase label, e.g. "The one-request rule". */
    eyebrow?: string;
    /** Icon snippet shown before the label. */
    icon?: Snippet;
  } = $props();
</script>

<div data-slot="content-card-header" class={cn("mb-4 flex items-center gap-3", className)}>
  {#if icon}
    <span data-slot="content-card-icon" class="grid size-5 shrink-0 place-items-center text-muted-foreground" aria-hidden="true">{@render icon()}</span>
  {/if}
  {#if eyebrow}
    <p class="font-mono text-xs tracking-widest text-muted-foreground uppercase">{eyebrow}</p>
  {/if}
</div>
