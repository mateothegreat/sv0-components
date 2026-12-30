<script lang="ts">
  import { cn } from "../../utils";
  import type { WithOptionalChildren, WithOptionalClass } from "@sv0/components/utils/props";
  import type { DocumentTone } from "./types";
  import Pill from "./pill.svelte";

  /** Title block: breadcrumb, title, status, author line. Put reviewers below as children. */
  let {
    breadcrumb = [],
    title,
    status,
    statusTone = "info",
    author,
    meta,
    children,
    class: className
  }: WithOptionalChildren & WithOptionalClass & {
    /** Path shown above the title, e.g. ["Atlas workspace", "Launch"]. */
    breadcrumb?: string[];
    /** Document title. */
    title: string;
    /** Status pill next to the title, e.g. "In review". */
    status?: string;
    /** Tone of the status pill. @default "info" */
    statusTone?: DocumentTone;
    /** Author name shown with an avatar. */
    author?: string;
    /** Line of metadata, e.g. "Updated 12 min ago · 467 words". */
    meta?: string;
  } = $props();
</script>

<header data-slot="document-header" class={cn("flex flex-col gap-3", className)}>
  {#if breadcrumb.length}
    <p class="font-mono text-[0.7rem] tracking-wide text-muted-foreground uppercase">{breadcrumb.join(" › ")}</p>
  {/if}
  <div class="flex flex-wrap items-start justify-between gap-3">
    <h1 class="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">{title}</h1>
    {#if status}<Pill tone={statusTone}>{status}</Pill>{/if}
  </div>
  {#if author || meta}
    <p class="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
      {#if author}<span class="font-medium text-foreground">{author}</span>{/if}
      {#if meta}<span>· {meta}</span>{/if}
    </p>
  {/if}
  {@render children?.()}
</header>
