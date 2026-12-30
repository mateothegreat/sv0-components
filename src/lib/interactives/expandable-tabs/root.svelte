<script lang="ts">
  import { usePropsBuilder, type WithOptionalClass } from "@sv0/components/utils/props";
  import { isSeparator, type ExpandableTab, type ExpandableTabItem } from "./types";

  /**
   * Icon tabs where the selected tab expands to show its label and the previous one shrinks back.
   * Arrow keys move between tabs.
   */
  type ExpandableTabsProps = {
    /** Tabs and separators, in order. */
    tabs: ExpandableTabItem[];
    /** Value of the selected tab (bindable). Defaults to the first tab. */
    value?: string;
    /** Animate the width change. Also turned off when the person prefers reduced motion. @default true */
    motion?: boolean;
    /** Called when the person picks a tab. */
    onValueChange?: (value: string) => void;
  } & WithOptionalClass;

  let { tabs, value = $bindable(), motion = true, onValueChange, ...rest }: ExpandableTabsProps = $props();

  const selectable = $derived(tabs.filter((t): t is ExpandableTab => !isSeparator(t)));
  const selected = $derived(selectable.find((t) => t.value === value) ?? selectable[0]);

  const built = $derived(
    usePropsBuilder(rest).withClassMerge(
      "inline-flex items-center gap-1 rounded-full border border-zinc-200 bg-white p-1.5 shadow-sm dark:border-white/10 dark:bg-neutral-950"
    )
  );

  const isActive = (item: ExpandableTab): boolean => selected?.value === item.value;

  const choose = (next: ExpandableTab) => {
    value = next.value;
    onValueChange?.(next.value);
  };

  /** Tab buttons, for arrow-key focus movement. */
  let buttons: HTMLButtonElement[] = [];

  const onKey = (event: KeyboardEvent, index: number) => {
    const step = event.key === "ArrowRight" ? 1 : event.key === "ArrowLeft" ? -1 : 0;
    if (!step) return;
    event.preventDefault();
    const nextIndex = (index + step + tabs.length) % tabs.length;
    let guard = 0;
    let target = nextIndex;
    // Skip separators.
    while (isSeparator(tabs[target]) && guard++ < tabs.length) {
      target = (target + step + tabs.length) % tabs.length;
    }
    const item = tabs[target];
    if (isSeparator(item)) return;
    choose(item);
    buttons[target]?.focus();
  };
</script>

<div role="tablist" aria-orientation="horizontal" data-slot="expandable-tabs" class={built.class} {...built.rest()}>
  {#each tabs as item, i (i)}
    {#if isSeparator(item)}
      <span class="mx-1 h-5 w-px bg-zinc-300 dark:bg-white/15" aria-hidden="true"></span>
    {:else}
      <button
        bind:this={buttons[i]}
        type="button"
        role="tab"
        aria-selected={isActive(item)}
        aria-label={item.label}
        tabindex={isActive(item) ? 0 : -1}
        data-state={isActive(item) ? "active" : "inactive"}
        class="flex h-9 items-center rounded-full px-2.5 text-zinc-500 outline-none hover:text-zinc-900 focus-visible:ring-2 focus-visible:ring-zinc-400 dark:text-white/55 dark:hover:text-white {motion
          ? 'transition-[background-color,color] duration-300 ease-out motion-reduce:transition-none'
          : ''} {isActive(item) ? 'bg-zinc-200/80 text-zinc-900 dark:bg-white/10 dark:text-white' : ''}"
        onclick={() => choose(item)}
        onkeydown={(event) => onKey(event, i)}>
        <item.icon class="size-5 shrink-0" />
        <span
          class="grid overflow-hidden {motion
            ? 'transition-[grid-template-columns,opacity,margin] duration-300 ease-out motion-reduce:transition-none'
            : ''}"
          style:grid-template-columns={isActive(item) ? "1fr" : "0fr"}
          style:opacity={isActive(item) ? 1 : 0}
          style:margin-left={isActive(item) ? "0.5rem" : "0"}>
          <span class="min-w-0 overflow-hidden whitespace-nowrap text-sm font-medium">{item.label}</span>
        </span>
      </button>
    {/if}
  {/each}
</div>
