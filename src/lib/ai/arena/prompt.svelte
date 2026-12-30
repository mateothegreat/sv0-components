<script lang="ts">
  import { cn } from "../../utils";
  import type { WithOptionalClass } from "@sv0/components/utils/props";
  import { useArena } from "./context";

  /** Prompt field, Run button, and optional preset chips. Runs every model with the same prompt. */
  let {
    presets = [],
    placeholder = "Ask every model the same thing",
    class: className
  }: WithOptionalClass & {
    /** Quick prompts shown as chips under the field. */
    presets?: string[];
    /** Field placeholder. */
    placeholder?: string;
  } = $props();

  const arena = useArena();

  const submit = (event: SubmitEvent) => {
    event.preventDefault();
    void arena.runAll();
  };
</script>

<form data-slot="arena-prompt" onsubmit={submit} class={cn("flex flex-col gap-3", className)}>
  <div class="flex items-center gap-2 rounded-xl border border-border bg-muted/40 p-2 pl-4">
    <input
      type="text"
      bind:value={arena.prompt}
      {placeholder}
      aria-label="Arena prompt"
      class="min-w-0 flex-1 bg-transparent text-sm text-foreground outline-none placeholder:text-muted-foreground" />
    <button
      type="submit"
      disabled={!arena.canRun}
      class="h-9 shrink-0 rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground disabled:opacity-40">
      {arena.running ? "Running…" : "Run"}
    </button>
  </div>
  {#if presets.length}
    <div class="flex flex-wrap gap-2">
      {#each presets as preset (preset)}
        <button
          type="button"
          onclick={() => (arena.prompt = preset)}
          class="rounded-full border border-border px-3 py-1 text-xs text-muted-foreground hover:text-foreground">{preset}</button>
      {/each}
    </div>
  {/if}
</form>
