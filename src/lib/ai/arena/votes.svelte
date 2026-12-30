<script lang="ts">
  import { cn } from "../../utils";
  import type { WithOptionalClass } from "@sv0/components/utils/props";
  import { useArena } from "./context";

  /**
   * Vote bar. One button per model, plus Tie and None. Hidden until a round has finished.
   */
  let { class: className }: WithOptionalClass = $props();

  const arena = useArena();
  const ready = $derived(arena.round > 0 && !arena.running);
  const pick = (choice: string) => arena.castVote(choice);
</script>

{#if ready}
  <div data-slot="arena-votes" class={cn("flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3", className)}>
    <span class="text-sm text-muted-foreground">Which answer is better?</span>
    <div class="flex flex-wrap gap-2">
      {#each arena.handlers as handler (handler.id)}
        <button
          type="button"
          aria-pressed={arena.vote === handler.id}
          onclick={() => pick(handler.id)}
          class={cn("h-8 rounded-md border px-3 text-xs", arena.vote === handler.id ? "border-foreground/40 text-foreground" : "border-border text-muted-foreground hover:text-foreground")}>
          {handler.label} is better
        </button>
      {/each}
      <button type="button" aria-pressed={arena.vote === "tie"} onclick={() => pick("tie")} class="h-8 rounded-md border border-border px-3 text-xs text-muted-foreground hover:text-foreground">Tie</button>
      <button type="button" aria-pressed={arena.vote === "none"} onclick={() => pick("none")} class="h-8 rounded-md border border-border px-3 text-xs text-muted-foreground hover:text-foreground">Both bad</button>
    </div>
  </div>
{/if}
