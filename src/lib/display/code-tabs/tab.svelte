<script module lang="ts">
  import type { CodeLang } from "../code/highlight";

  /** Props for a single tab. Renders no markup; the Root displays its code. */
  export type CodeTabProps = {
    /** Tab label. Also the value used to select the tab. */
    title: string;
    /** Source shown when this tab is active. */
    code: string;
    /** Language for syntax highlighting. @default "text" */
    lang?: CodeLang;
    /** 1-based line numbers to highlight. */
    highlight?: number[];
  };
</script>

<script lang="ts">
  import { onDestroy } from "svelte";
  import { useCodeTabs } from "./context";
  import { nextTabId } from "./state.svelte";

  let { title, code, lang = "text", highlight = [] }: CodeTabProps = $props();

  const tabs = useCodeTabs();
  const id = nextTabId();

  // Getters read the current props, so changes to a tab show up in the Root without re-registering.
  tabs.register({
    id,
    get title() {
      return title;
    },
    get code() {
      return code;
    },
    get lang() {
      return lang;
    },
    get highlight() {
      return highlight;
    }
  });

  onDestroy(() => tabs.unregister(id));
</script>
