<script lang="ts">
  import Icon from "@iconify/svelte";
  import { cn } from "../../utils";
  import { highlightThemed, type CodeLang } from "../code/highlight";

  /**
   * Single code snippet, highlighted with Shiki in the light or dark theme that matches the page.
   * Use `CodeTabs` for several snippets.
   */
  let {
    code = "",
    lang = "text",
    title,
    hideCopy = false,
    scrollable = false,
    class: className
  }: {
    /** Source code to show. */
    code?: string;
    /** Language for highlighting. Unknown languages render as plain text. @default "text" */
    lang?: CodeLang;
    /** Label shown after the language badge. */
    title?: string;
    /** Hide the copy button. @default false */
    hideCopy?: boolean;
    /**
     * Scroll long lines sideways instead of wrapping them. When false, lines wrap inside the block
     * and nothing scrolls horizontally. @default false
     */
    scrollable?: boolean;
    /** Extra classes on the wrapper. */
    class?: string | string[];
  } = $props();

  const html = $derived(highlightThemed(code, lang));

  let copied = $state(false);
  let timer: ReturnType<typeof setTimeout> | undefined;

  /** Copies the snippet to the clipboard and shows a short confirmation. */
  const copy = async (): Promise<void> => {
    try {
      await navigator.clipboard?.writeText(code);
    } catch {
      // The browser blocked the write (permissions or no user gesture). Keep the label as it is.
      return;
    }
    copied = true;
    clearTimeout(timer);
    timer = setTimeout(() => (copied = false), 1500);
  };
</script>

<div
  data-slot="code-block"
  class={cn(
    "min-w-0 overflow-hidden rounded-xl border border-border bg-card text-foreground shadow-sm",
    ...(Array.isArray(className) ? className : [className])
  )}>
  <div
    data-slot="code-block-header"
    class="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-b border-border bg-muted/50 px-4 py-2">
    <div class="flex min-w-0 items-center gap-3">
      <span
        data-slot="code-block-language"
        class="shrink-0 rounded-md bg-sky-500/10 px-2 py-0.5 font-mono text-[11px] tracking-wide text-sky-600 ring-1 ring-sky-500/30 dark:text-sky-300">
        {lang}
      </span>
      {#if title}
        <span class="truncate font-mono text-xs tracking-wide text-muted-foreground">{title}</span>
      {/if}
    </div>
    {#if !hideCopy}
      <button
        type="button"
        onclick={copy}
        aria-label={copied ? "Copied" : "Copy code"}
        title={copied ? "Copied" : "Copy code"}
        class="rounded-md p-1.5 text-muted-foreground transition-colors duration-300 hover:bg-muted hover:text-foreground">
        {#if copied}<Icon icon="lucide:check" class="size-4" aria-hidden="true" />{:else}<Icon icon="lucide:copy" class="size-4" aria-hidden="true" />{/if}
      </button>
    {/if}
  </div>
  <div
    data-slot="code-block-body"
    data-scrollable={scrollable}
    class={cn("code-body p-4 font-mono text-[13px] leading-6", scrollable ? "overflow-x-auto" : "overflow-x-hidden")}>
    {@html html}
  </div>
</div>

<style>
  /* Shiki writes both themes as variables on each token. Pick the one that matches the page. */
  .code-body :global(.shiki) {
    background: transparent !important;
  }
  /* Long lines wrap inside the block unless the block is scrollable. */
  .code-body[data-scrollable="false"] :global(pre) {
    white-space: pre-wrap;
    overflow-wrap: anywhere;
  }
  /*
   * Scrollable blocks: the long line must scroll inside the block, not widen it. `contain:
   * inline-size` stops the line's width from counting toward the parents' width, so a flex or grid
   * ancestor cannot grow past the page.
   */
  .code-body[data-scrollable="true"] {
    contain: inline-size;
    max-width: 100%;
  }
  .code-body :global(.shiki span) {
    color: var(--shiki-light);
  }
  :global(html.dark) .code-body :global(.shiki span) {
    color: var(--shiki-dark);
  }
</style>
