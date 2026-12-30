<script lang="ts">
  import { cn } from "../../utils";
  import { setContextBlock } from "./context";
  import { defaultLabels } from "./labels";
  import { formatContextTokens } from "./math";
  import { ContextBlockState } from "./state.svelte";
  import type { WithChildren, WithOptionalClass } from "@sv0/components/utils/props";
  import type { ContextBlockLabels, ContextBlockProps } from "./types";

  /**
   * Picks what goes into the model's context: sources with token costs, shown in a coloured
   * window bar. Compose the parts (`ContextBlock.Header`, `Readout`, `Meter`, `Status`,
   * `Toolbar`, `List`, `Footer`) inside.
   */
  let {
    items,
    limit,
    reserved,
    selected = $bindable([]),
    modes = $bindable({}),
    highlightedId = null,
    onAttach,
    labels: labelOverrides = {},
    formatTokens = formatContextTokens,
    children,
    class: className
  }: ContextBlockProps & WithChildren &
    WithOptionalClass = $props();

  const labels = $derived<ContextBlockLabels>({
    ...defaultLabels,
    ...labelOverrides,
    typeLabels: { ...defaultLabels.typeLabels, ...labelOverrides.typeLabels }
  });

  // Read through getters so every part sees the latest props.
  const state = setContextBlock(
    new ContextBlockState({
      items: () => items,
      limit: () => limit,
      reserved: () => reserved,
      selected: () => selected,
      setSelected: (ids) => (selected = ids),
      modes: () => modes,
      setModes: (next) => (modes = next),
      highlightedId: () => highlightedId,
      onAttach: () => onAttach,
      labels: () => labels,
      formatTokens: () => formatTokens
    })
  );
</script>

<div
  data-slot="context-block"
  class={cn("flex w-full max-w-xl flex-col gap-1.5 rounded-2xl border bg-card p-2", className)}>
  {@render children()}
</div>
