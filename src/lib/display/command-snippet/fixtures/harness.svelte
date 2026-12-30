<script lang="ts">
  import CommandSnippet from "../root.svelte";
  import type { PackageManager } from "../convert";

  let {
    command,
    storageKey,
    defaultValue,
    value,
    onValueChange
  }: {
    command: string;
    storageKey?: string | false;
    defaultValue?: PackageManager;
    value?: PackageManager;
    onValueChange?: (m: PackageManager) => void;
  } = $props();
</script>

<CommandSnippet {command} {storageKey} {defaultValue} {value} {onValueChange} />
