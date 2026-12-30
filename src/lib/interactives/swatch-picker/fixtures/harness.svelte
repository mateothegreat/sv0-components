<script lang="ts">
  import { SwatchPicker } from "../index";
  import type { Swatch } from "../types";

  let {
    swatches,
    value,
    allowCustom = false,
    onValueChange
  }: {
    swatches: Swatch[];
    value?: string;
    allowCustom?: boolean;
    onValueChange?: (v: string) => void;
  } = $props();

  // svelte-ignore state_referenced_locally
  let color = $state<string | undefined>(value);
</script>

<SwatchPicker {swatches} bind:value={color} {allowCustom} {onValueChange} aria-label="Label colour" />
<output data-testid="value">{color}</output>
