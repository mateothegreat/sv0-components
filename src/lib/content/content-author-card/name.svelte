<script lang="ts">
  import { cn } from "../../utils";
  import type { WithOptionalChildren, WithOptionalClass } from "@sv0/components/utils/props";

  /**
   * Heading block: a small "Written by" label above the author's name. The label is shown
   * unless `label` is set to an empty string.
   */
  let {
    name,
    label = "Written by",
    class: className
  }: WithOptionalClass & {
    /** Author's full name. */
    name: string;
    /** Small uppercase label above the name. @default "Written by" */
    label?: string;
  } = $props();
</script>

<div data-slot="content-author-name" class={cn("flex flex-col gap-1", className)}>
  {#if label}
    <p class="font-mono text-xs tracking-widest text-muted-foreground uppercase">{label}</p>
  {/if}
  <p class="text-lg font-semibold text-foreground">{name}</p>
</div>
