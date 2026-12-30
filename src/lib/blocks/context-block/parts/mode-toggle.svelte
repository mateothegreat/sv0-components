<script lang="ts">
  import { cn } from "../../../utils";
  import { useContextBlock } from "../context";
  import type { ContextMode } from "../types";
  import type { WithOptionalClass } from "@sv0/components/utils/props";

  /** Full or excerpts choice for one source. Shown only for sources that have excerpts. */
  let { id, name, class: className }: WithOptionalClass & {
    /** Id of the source this toggle controls. */
    id: string;
    /** Source name, for the accessible label. */
    name: string;
  } = $props();

  const ctx = useContextBlock();
  const mode = $derived(ctx.modeOf(id));
  const modes: { value: ContextMode; label: () => string }[] = [
    { value: "full", label: () => ctx.labels.fullMode },
    { value: "excerpts", label: () => ctx.labels.excerptsMode }
  ];
</script>

<div role="radiogroup" aria-label={`How to include ${name}`} class={cn("flex rounded-full bg-foreground/[0.05] p-0.5 text-xs", className)}>
  {#each modes as m (m.value)}
    <button
      type="button"
      role="radio"
      aria-checked={mode === m.value}
      class={cn(
        "rounded-full px-2.5 py-1 transition-colors",
        mode === m.value ? "bg-background text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"
      )}
      onclick={() => ctx.setMode(id, m.value)}>{m.label()}</button>
  {/each}
</div>
