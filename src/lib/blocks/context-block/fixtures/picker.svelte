<script lang="ts">
  import { ContextBlock } from "../index";
  import { sampleItems } from "./items";
  import type { ContextItem, ContextMode, ContextReserved } from "../types";

  let {
    items = sampleItems,
    limit = 128000,
    reserved = { label: "System + chat", tokens: 11400 },
    selected: initialSelected = [],
    modes: initialModes = {},
    highlightedId = null,
    onAttach
  }: {
    items?: ContextItem[];
    limit?: number;
    reserved?: ContextReserved;
    selected?: string[];
    modes?: Record<string, ContextMode>;
    highlightedId?: string | null;
    onAttach?: (ids: string[], modes: Record<string, ContextMode>) => void;
  } = $props();

  // svelte-ignore state_referenced_locally
  let selected = $state<string[]>([...initialSelected]);
  // svelte-ignore state_referenced_locally
  let modes = $state<Record<string, ContextMode>>({ ...initialModes });
</script>

<ContextBlock.Root {items} {limit} {reserved} bind:selected bind:modes {highlightedId} {onAttach}>
  <ContextBlock.Header model="GPT-5" />
  <ContextBlock.Readout />
  <ContextBlock.Meter />
  <ContextBlock.Status />
  <ContextBlock.Toolbar />
  <ContextBlock.List />
  <ContextBlock.Footer />
</ContextBlock.Root>
<output data-testid="selected">{selected.join(",")}</output>
<output data-testid="modes">{JSON.stringify(modes)}</output>
