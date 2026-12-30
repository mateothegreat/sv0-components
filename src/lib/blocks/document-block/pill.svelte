<script lang="ts">
  import { cn } from "../../utils";
  import type { WithChildren, WithOptionalClass } from "@sv0/components/utils/props";
  import type { DocumentTone } from "./types";

  /** Small status label. Colour follows `tone`. */
  let { tone = "neutral", children, class: className }: WithChildren & WithOptionalClass & {
    /** Colour meaning. @default "neutral" */
    tone?: DocumentTone;
  } = $props();

  const look: Record<DocumentTone, string> = {
    neutral: "border-foreground/15 text-muted-foreground",
    success: "border-emerald-500/40 bg-emerald-500/10 text-emerald-400",
    info: "border-sky-500/40 bg-sky-500/10 text-sky-400",
    warning: "border-amber-500/40 bg-amber-500/10 text-amber-400",
    danger: "border-red-500/40 bg-red-500/10 text-red-400"
  };
</script>

<span data-slot="document-pill" data-tone={tone} class={cn("inline-flex shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium", look[tone], className)}>
  {@render children()}
</span>
