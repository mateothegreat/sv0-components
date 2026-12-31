<script lang="ts">
  import { CodeBlock } from "./index";
  import type { CodeLang } from "./index";

  let {
    code = "",
    lang = "text",
    title,
    hideCopy = false,
    scrollable = false
  }: { code?: string; lang?: CodeLang; title?: string; hideCopy?: boolean; scrollable?: boolean } = $props();
</script>

<CodeBlock {code} {lang} {title} {hideCopy} {scrollable} />
