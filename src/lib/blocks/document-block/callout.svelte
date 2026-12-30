<script lang="ts">
  import { cn } from "../../utils";
  import type { WithChildren, WithOptionalClass } from "@sv0/components/utils/props";
  import type { DocumentTone } from "./types";
  import Pill from "./pill.svelte";

  /** Highlighted note: a decision, a warning, or information. */
  let { title, due, tone = "warning", children, class: className }: WithChildren & WithOptionalClass & {
    /** Label in capitals, e.g. "Decision needed". */
    title: string;
    /** Right-hand tag, e.g. "Due Fri". */
    due?: string;
    /** Tone of the box and its label. @default "warning" */
    tone?: DocumentTone;
  } = $props();

  const box: Record<DocumentTone, string> = {
    neutral: "border-foreground/15 bg-foreground/[0.03]",
    success: "border-emerald-500/30 bg-emerald-500/[0.06]",
    info: "border-sky-500/30 bg-sky-500/[0.06]",
    warning: "border-amber-500/30 bg-amber-500/[0.06]",
    danger: "border-red-500/30 bg-red-500/[0.06]"
  };
</script>

<aside data-slot="document-callout" data-tone={tone} class={cn("flex flex-col gap-3 rounded-xl border p-4", box[tone], className)}>
  <div class="flex items-center justify-between gap-3">
    <p class="text-xs font-semibold tracking-wide uppercase text-foreground">{title}</p>
    {#if due}<Pill tone={tone}>{due}</Pill>{/if}
  </div>
  <div class="text-[0.95rem] leading-7 text-foreground/85">{@render children()}</div>
</aside>
