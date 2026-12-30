<script module lang="ts">
  import type { PackageManager } from "./convert";
  export type { PackageManager };
</script>

<script lang="ts">
  import Icon from "@iconify/svelte";
  import { usePropsBuilder, type WithOptionalClass } from "@sv0/components/utils/props";
  import { onDestroy } from "svelte";
  import { convertCommand, PACKAGE_MANAGERS } from "./convert";
  import { listenForStorage, saveManager, savedManager } from "./store.svelte";

  /**
   * An install command with package manager tabs and a copy button.
   * Write the command once for npm; the other managers are derived and the choice is remembered.
   */
  type CommandSnippetProps = {
    /** The command written for npm, e.g. `npm install motion`. Converted for each manager. */
    command: string;
    /** Managers offered, in order. @default ["pnpm", "npm", "yarn", "bun"] */
    managers?: PackageManager[];
    /** Controlled manager. */
    value?: PackageManager;
    /** Manager used when nothing is saved and no `value` is given. Defaults to the first of `managers`. */
    defaultValue?: PackageManager;
    /** Called when the person picks a manager. */
    onValueChange?: (manager: PackageManager) => void;
    /**
     * Saves the choice in localStorage under this key. Snippets with the same key switch together.
     * Pass `false` to turn saving off.
     * @default "package-manager"
     */
    storageKey?: string | false;
  } & WithOptionalClass;

  let {
    command,
    managers = PACKAGE_MANAGERS,
    value,
    defaultValue,
    onValueChange,
    storageKey = "package-manager",
    ...rest
  }: CommandSnippetProps = $props();

  const built = $derived(
    usePropsBuilder(rest).withClassMerge(
      "w-full overflow-hidden rounded-xl border border-zinc-200 bg-white font-mono text-sm text-zinc-800 shadow-2xl dark:border-white/10 dark:bg-neutral-950 dark:text-neutral-200"
    )
  );

  const fallback = $derived(defaultValue && managers.includes(defaultValue) ? defaultValue : managers[0]);
  let local = $state<PackageManager | undefined>(undefined);
  const saved = $derived(storageKey ? savedManager(storageKey) : null);
  const manager = $derived.by(() => {
    if (value) return value;
    if (saved && managers.includes(saved)) return saved;
    return local ?? fallback;
  });

  $effect(() => {
    if (!storageKey) return;
    return listenForStorage(storageKey);
  });

  const text = $derived(convertCommand(command, manager));

  let copied = $state(false);
  let timer: ReturnType<typeof setTimeout> | undefined;
  onDestroy(() => clearTimeout(timer));

  const copy = async () => {
    await navigator.clipboard?.writeText(text);
    copied = true;
    clearTimeout(timer);
    timer = setTimeout(() => (copied = false), 1500);
  };

  const choose = (next: PackageManager) => {
    local = next;
    if (storageKey && value === undefined) saveManager(storageKey, next);
    onValueChange?.(next);
  };

  /** Tab buttons, for arrow-key focus movement. */
  let tabEls: HTMLButtonElement[] = [];

  const onKey = (event: KeyboardEvent, index: number) => {
    const step = event.key === "ArrowRight" ? 1 : event.key === "ArrowLeft" ? -1 : 0;
    if (!step) return;
    event.preventDefault();
    const nextIndex = (index + step + managers.length) % managers.length;
    choose(managers[nextIndex]);
    tabEls[nextIndex]?.focus();
  };
</script>

<div data-slot="command-snippet" class={built.class} {...built.rest()}>
  <div class="flex items-center justify-between gap-2 border-b border-zinc-200 px-2 dark:border-white/10">
    <div role="tablist" aria-label="Package manager" class="flex min-w-0 gap-1 overflow-x-auto">
      {#each managers as m, i (m)}
        <button
          bind:this={tabEls[i]}
          type="button"
          role="tab"
          data-pm={m}
          aria-selected={manager === m}
          tabindex={manager === m ? 0 : -1}
          class="relative h-9 shrink-0 px-2.5 font-mono text-[12.5px] transition-colors outline-none focus-visible:text-zinc-900 dark:focus-visible:text-white {manager ===
          m
            ? 'text-zinc-900 dark:text-white'
            : 'text-zinc-400 hover:text-zinc-700 dark:text-white/45 dark:hover:text-white/80'}"
          onclick={() => choose(m)}
          onkeydown={(event) => onKey(event, i)}>
          {m}
          <span
            class="absolute inset-x-2 bottom-0 h-px rounded-full transition-colors {manager === m
              ? 'bg-zinc-900 dark:bg-white'
              : 'bg-transparent'}"
            aria-hidden="true"></span>
        </button>
      {/each}
    </div>
    <button
      type="button"
      aria-label="Copy command"
      onclick={copy}
      class="grid size-7 shrink-0 place-items-center rounded-md text-zinc-500 transition-colors hover:bg-zinc-100 hover:text-zinc-900 dark:text-white/55 dark:hover:bg-white/10 dark:hover:text-white">
      {#if copied}<Icon icon="lucide:check" class="size-4" />{:else}<Icon icon="lucide:copy" class="size-4" />{/if}
    </button>
  </div>

  <div class="flex items-center gap-3 px-4 py-4">
    <Icon icon="lucide:terminal" class="size-4 shrink-0 text-zinc-400 dark:text-white/45" aria-hidden="true" />
    <code class="min-w-0 flex-1 overflow-x-auto whitespace-nowrap">{text}</code>
  </div>
</div>
