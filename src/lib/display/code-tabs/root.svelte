<script lang="ts">
  import Icon from "@iconify/svelte";
  import { usePropsBuilder, type WithChildren, type WithOptionalClass } from "@sv0/components/utils/props";
  import { onDestroy, type Snippet } from "svelte";
  import { fade } from "svelte/transition";
  import { highlight } from "../code/highlight";
  import { setCodeTabs } from "./context";
  import { CodeTabsState } from "./state.svelte";

  /**
   * Tabbed code block. Put `CodeTab.Tab` children inside; each tab supplies its
   * own `title` and `code`.
   */
  type CodeTabsProps = {
    /** Title of the active tab (bindable). Defaults to the first tab. */
    value?: string;
    /**
     * Fade the code in when the tab changes. Also turned off when the person prefers reduced motion.
     * @default true
     */
    motion?: boolean;
  } & WithChildren &
    WithOptionalClass;

  let { value = $bindable(), motion = true, children, ...rest }: CodeTabsProps = $props();

  const reduceMotion = $derived(
    typeof window !== "undefined" &&
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
  const fadeDuration = $derived(motion && !reduceMotion ? 180 : 0);

  const tabs = setCodeTabs(new CodeTabsState());

  const current = $derived(
    tabs.entries.find((e) => e.title === value) ?? tabs.entries[0]
  );
  const html = $derived(
    current
      ? highlight(current.code.trimEnd(), current.lang, current.highlight)
      : ""
  );

  let copied = $state(false);
  let timer: ReturnType<typeof setTimeout> | undefined;

  const copy = async () => {
    if (!current) return;
    await navigator.clipboard?.writeText(current.code);
    copied = true;
    clearTimeout(timer);
    timer = setTimeout(() => (copied = false), 1500);
  };

  onDestroy(() => clearTimeout(timer));

  const built = $derived(
    usePropsBuilder(rest).withClassMerge(
      "w-full overflow-hidden rounded-xl border border-white/10 bg-[#0c0c0c] text-neutral-200 shadow-2xl"
    )
  );
</script>

<div data-slot="code-tabs" class={built.class} {...built.rest()}>
  <!-- Tab children register themselves and render nothing. -->
  <div class="hidden" aria-hidden="true">
    {@render children?.()}
  </div>

  <div
    class="flex items-center justify-between gap-2 border-b border-white/10 px-2">
    <div role="tablist" class="flex min-w-0 gap-1 overflow-x-auto">
      {#each tabs.entries as entry (entry.id)}
        <button
          type="button"
          role="tab"
          aria-selected={current?.id === entry.id}
          class="relative flex h-10 shrink-0 items-center gap-1.5 px-3.5 font-mono text-xs transition-colors {current?.id ===
          entry.id
            ? 'text-white'
            : 'text-white/45 hover:text-white/80'}"
          onclick={() => (value = entry.title)}>
          {entry.title}
          {#if current?.id === entry.id}
            <span
              class="absolute inset-x-3 -bottom-px h-px bg-white"
              aria-hidden="true"></span>
          {/if}
        </button>
      {/each}
    </div>
    <button
      type="button"
      aria-label="Copy code"
      onclick={copy}
      disabled={!current}
      class="grid size-8 shrink-0 place-items-center rounded-md text-white/60 hover:bg-white/10 hover:text-white disabled:opacity-40">
      {#if copied}<Icon icon="lucide:check" class="size-4" />{:else}<Icon
          icon="lucide:copy"
          class="size-4" />{/if}
    </button>
  </div>

  {#if current}
    {#key current.id}
      <div
        class="code-tabs-body overflow-x-auto p-4 font-mono text-[14px] leading-7"
        in:fade={{ duration: fadeDuration }}>
        {@html html}
      </div>
    {/key}
  {/if}
</div>

<style>
  .code-tabs-body :global(pre) {
    margin: 0;
    background: transparent !important;
    font: inherit;
  }
  .code-tabs-body :global(code) {
    font: inherit;
  }
  .code-tabs-body :global(.line.highlighted) {
    display: inline-block;
    width: 100%;
    background: rgb(255 255 255 / 0.06);
    box-shadow: inset 2px 0 0 #60a5fa;
  }
</style>
