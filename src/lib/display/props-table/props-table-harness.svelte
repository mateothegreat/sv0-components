<script lang="ts">
  import { PropsTable, type PropRow } from "./index";

  let { rows = [] }: { rows?: PropRow[] } = $props();
</script>

<PropsTable {rows} />
