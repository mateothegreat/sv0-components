<script lang="ts">
  import { cn } from "../../../utils";
  import { useContextBlock } from "../context";
  import Icon from "./icon.svelte";
  import type { IconName } from "../icon-paths";
  import type { WithOptionalClass } from "@sv0/components/utils/props";
  import type { Snippet } from "svelte";

  /** Title row: icon, title, a subtitle (defaults to the source count and window), and an optional model tag. */
  let {
    title = "Add context",
    subtitle,
    model,
    icon = "file",
    class: className
  }: WithOptionalClass & {
    /** Heading. @default "Add context" */
    title?: string;
    /** Line under the heading. Defaults to "N sources · window". */
    subtitle?: string;
    /** Model name, shown as a tag on the right. */
    model?: string;
    /** Icon in the heading. @default "file" */
    icon?: IconName;
  } = $props();

  const ctx = useContextBlock();
  const formatted = $derived(ctx.format(ctx.limit));
  const shown = $derived(subtitle ?? `${ctx.items.length} sources · ${formatted} token window`);
</script>

<div data-slot="context-block-header" class={cn("flex items-start justify-between gap-3 px-2 pt-2", className)}>
  <div class="flex min-w-0 items-center gap-3">
    <span class="grid size-9 shrink-0 place-items-center rounded-xl bg-foreground/[0.05] text-muted-foreground">
      <Icon name={icon} />
    </span>
    <div class="min-w-0">
      <p class="truncate text-sm font-medium text-foreground">{title}</p>
      <p class="truncate text-xs text-muted-foreground">{shown}</p>
    </div>
  </div>
  {#if model}
    <span class="shrink-0 rounded-full border px-2 py-0.5 text-xs text-muted-foreground">{model}</span>
  {/if}
</div>
