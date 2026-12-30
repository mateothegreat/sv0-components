<script lang="ts">
  import { cn } from "../../utils";
  import type { WithOptionalClass } from "@sv0/components/utils/props";
  import type { ArenaHandler, ArenaStatus } from "./handler.svelte";
  import { useArena } from "./context";
  import ModelPicker from "../model-picker/root.svelte";

  /** One model's answer: label, status, streamed output, metrics, and cancel or retry. */
  let {
    handler,
    class: className
  }: WithOptionalClass & {
    /** The model to show. */
    handler: ArenaHandler;
  } = $props();

  const arena = useArena();

  const badge: Record<ArenaStatus, string> = {
    idle: "text-neutral-500 border-white/10",
    running: "text-sky-400 border-sky-500/40",
    done: "text-emerald-400 border-emerald-500/40",
    failed: "text-red-400 border-red-500/40",
    cancelled: "text-neutral-400 border-white/20"
  };
  const label: Record<ArenaStatus, string> = {
    idle: "Idle",
    running: "Streaming",
    done: "Done",
    failed: "Failed",
    cancelled: "Stopped"
  };
  const ms = (value: number | null) => (value === null ? "–" : `${(value / 1000).toFixed(2)}s`);
</script>

<article data-slot="arena-pane" data-status={handler.status} class={cn("flex min-w-0 flex-col gap-3 rounded-xl border border-white/10 bg-neutral-900 p-4", className)}>
  <header class="flex items-center justify-between gap-2">
    {#if arena.models.length > 0}
      <ModelPicker
        models={arena.models}
        value={handler.modelId}
        onValueChange={(id) => arena.switchModel(handler, id)}
        searchPlaceholder="Search models"
        placeholder={handler.label} />
    {:else}
      <h3 class="truncate text-sm font-medium text-white">{handler.label}</h3>
    {/if}
    <span class={cn("rounded-full border px-2.5 py-0.5 text-xs", badge[handler.status])}>{label[handler.status]}</span>
  </header>

  <div class="min-h-40 flex-1 text-sm leading-relaxed whitespace-pre-wrap text-neutral-200">
    {#if handler.error}
      <p class="text-red-400">{handler.error}</p>
    {:else if handler.output}
      {handler.output}
    {:else}
      <p class="text-neutral-600">Waiting for a prompt.</p>
    {/if}
  </div>

  <footer class="flex flex-wrap items-center justify-between gap-2 font-mono text-xs text-neutral-500">
    <span>first token {ms(handler.firstTokenMs)} · {handler.throughput ? handler.throughput.toFixed(0) : "–"} tok/s</span>
    <span class="flex gap-1">
      {#if handler.status === "running"}
        <button type="button" onclick={() => handler.cancel()} class="rounded-md px-2 py-1 hover:text-white">Stop</button>
      {:else if handler.status === "done" || handler.status === "failed" || handler.status === "cancelled"}
        <button type="button" onclick={() => handler.retry()} class="rounded-md px-2 py-1 hover:text-white">Retry</button>
      {/if}
      <button type="button" onclick={() => arena.remove(handler.id)} class="rounded-md px-2 py-1 hover:text-white" aria-label={`Remove ${handler.label}`}>Remove</button>
    </span>
  </footer>
</article>
