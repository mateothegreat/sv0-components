<script lang="ts">
  import { ExpandableTabs } from "../index";
  import type { ExpandableTabItem } from "../types";
  import Dot from "./dot.svelte";

  let {
    tabs,
    value,
    onValueChange
  }: { tabs: ExpandableTabItem[]; value?: string; onValueChange?: (v: string) => void } = $props();
</script>

<ExpandableTabs {tabs} {value} {onValueChange} motion={false} />
