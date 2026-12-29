<script lang="ts">
  import Icon from "@iconify/svelte";
  import { cn } from "../../utils";
  import { highlight, type CodeLang } from "./highlight";

  export type CodeTab = {
    id: string;
    label: string;
    code: string;
    lang: CodeLang;
  };

  let {
    code = "",
    lang = "text",
    tabs,
    active = $bindable(),
    label,
    hideToolbar = false,
    class: className,
    bodyClass
  }: {
    /** Single-snippet mode. Ignored when `tabs` is set. */
    code?: string;
    lang?: CodeLang;
    /** Tabbed mode: switch between several snippets from the toolbar. */
    tabs?: CodeTab[];
    /** Id of the active tab (bindable). Defaults to the first tab. */
    active?: string;
    /** Text shown in the toolbar in single-snippet mode (e.g. a language name). */
    label?: string;
    hideToolbar?: boolean;
    class?: string;
    bodyClass?: string;
  } = $props();

  const current = $derived(
    tabs ? (tabs.find((t) => t.id === active) ?? tabs[0]) : undefined
  );
  const shownCode = $derived(current ? current.code : code);
  const shownLang = $derived<CodeLang>(current ? current.lang : lang);
  const html = $derived(highlight(shownCode, shownLang));

  let copied = $state(false);
  let timer: ReturnType<typeof setTimeout> | undefined;
  async function copy() {
    await navigator.clipboard?.writeText(shownCode);
    copied = true;
    clearTimeout(timer);
    timer = setTimeout(() => (copied = false), 1500);
  }
</script>

<div
  class={cn(
    "code-block overflow-hidden rounded-xl border border-[#262626] bg-[#080a0c]",
    className
  )}>
  {#if !hideToolbar}
    <div class="flex items-center justify-between gap-4 px-4 py-3">
      {#if tabs}
        <div
          role="tablist"
          class="flex gap-1 rounded-lg border border-[#2a2f36] bg-[#0d1014] p-1 text-[14px]">
          {#each tabs as t (t.id)}
            <button
              type="button"
              role="tab"
              aria-selected={current?.id === t.id}
              onclick={() => (active = t.id)}
              class="rounded-md px-3 py-1.5 transition-colors {current?.id ===
              t.id
                ? 'bg-[#1c2128] text-[#d4ff3a]'
                : 'text-[#9aa3ad] hover:text-white'}">
              {t.label}
            </button>
          {/each}
        </div>
      {:else if label}
        <span class="font-mono text-xs tracking-wider text-[#8e8e93] uppercase">
          {label}
        </span>
      {:else}
        <span></span>
      {/if}
      <button
        type="button"
        aria-label="Copy code"
        onclick={copy}
        class="rounded-md p-2 text-[#9aa3ad] hover:bg-[#1c2128] hover:text-white">
        {#if copied}<Icon icon="bi:check-lg" class="size-4" />{:else}
          <Icon icon="basil:copy-solid" class="size-4" />{/if}
      </button>
    </div>
  {/if}
  <div
    class={cn(
      "code-body overflow-x-auto p-6 font-mono text-[14px] leading-7",
      !hideToolbar && "border-t border-[#262626]",
      bodyClass
    )}>
    {@html html}
  </div>
</div>

<style>
  .code-body :global(pre) {
    margin: 0;
    background: transparent !important;
    font: inherit;
  }
  .code-body :global(code) {
    font: inherit;
  }
</style>
