<script lang="ts">
  import { CodeTab } from "../index";

  let {
    value,
    showSecond = true,
    withHighlight = false,
    motion = false
  }: { value?: string; showSecond?: boolean; withHighlight?: boolean; motion?: boolean } = $props();
</script>

<CodeTab.Root {value} {motion}>
  <CodeTab.Tab title="app.jsx" code={"const app = 1;\nexport default app;"} lang="javascript" highlight={withHighlight ? [2] : []} />
  {#if showSecond}
    <CodeTab.Tab title="lib/utils.js" code={"export const util = 2;"} lang="javascript" />
  {/if}
</CodeTab.Root>
