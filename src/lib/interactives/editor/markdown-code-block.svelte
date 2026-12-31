<script lang="ts">
  import { CodeBlock } from "../../display/code-block";
  import { toCodeLang } from "./code-language";

  /**
   * Code block rendered inside the editor preview. Carta passes the code and the fence name as
   * `data-code` and `data-lang` attributes, which arrive here as `dataCode` and `dataLang`.
   */
  let {
    dataCode = "",
    dataLang
  }: {
    /** The code text from the fence. */
    dataCode?: string;
    /** The fence name, such as `ts`. */
    dataLang?: string;
  } = $props();
</script>

<CodeBlock code={dataCode} lang={toCodeLang(dataLang)} scrollable={true} />
