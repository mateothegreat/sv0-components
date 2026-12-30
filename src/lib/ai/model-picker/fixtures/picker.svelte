<script lang="ts">
  import { ModelPicker, type ModelOption } from "../index";
  import type { Snippet } from "svelte";

  let { detail }: { detail?: string } = $props();

  const models: ModelOption[] = [
    { id: "sonnet", name: "Claude Sonnet 5.5", provider: "Anthropic", description: "Balanced" },
    { id: "gpt", name: "GPT-6.1 Sol", provider: "OpenAI", description: "Fast" },
    { id: "mistral", name: "Mistral Large 4", provider: "Mistral", description: "Open weights" }
  ];

  let value = $state("sonnet");
  let changes = $state<string[]>([]);
</script>

{#snippet mark(model: ModelOption)}
  <svg viewBox="0 0 24 24" class="size-4 text-orange-400" fill="currentColor" aria-hidden="true"><circle cx="12" cy="12" r="3" /></svg>
{/snippet}
<ModelPicker {models} bind:value {detail} searchable icon={mark} onValueChange={(id) => changes.push(id)} />
<output data-testid="value">{value}</output>
<output data-testid="changes">{changes.join(",")}</output>
