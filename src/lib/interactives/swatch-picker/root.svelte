<script lang="ts">
  import type { WithOptionalClass } from "@sv0/components/utils/props";
  import { cn } from "../../utils";
  import type { Swatch } from "./types";

  /**
   * Row of color swatches. Pick one; the selected swatch shows a check.
   * `allowCustom` adds a last swatch that opens the native color input.
   */
  let {
    swatches,
    value = $bindable(),
    onValueChange,
    allowCustom = false,
    "aria-label": ariaLabel = "Colour",
    class: className
  }: {
    /** Colors to offer, in order. */
    swatches: Swatch[];
    /** Selected color (bindable). Defaults to the first swatch. */
    value?: string;
    /** Called when the person picks a color. */
    onValueChange?: (value: string) => void;
    /** Show a custom color input after the swatches. @default false */
    allowCustom?: boolean;
    /** Accessible name for the group. @default "Colour" */
    "aria-label"?: string;
  } & WithOptionalClass = $props();

  const normalize = (v: string) => v.toLowerCase();

  // Start on the first swatch when nothing is chosen yet, so the group always shows a selection.
  $effect(() => {
    if (value === undefined && swatches.length > 0) value = swatches[0].value;
  });

  const current = $derived(value ?? "");
  const matched = $derived(swatches.find((s) => normalize(s.value) === normalize(current)));
  /** Whether the current value is a custom color not in the swatch list. */
  const isCustom = $derived(allowCustom && !!current && !matched);
  /** The swatch to show as selected. A custom color selects no swatch. */
  const selected = $derived(matched ?? (isCustom ? undefined : swatches[0]));

  const isActive = (swatch: Swatch): boolean => selected?.value === swatch.value;

  const choose = (color: string) => {
    value = color;
    onValueChange?.(color);
  };

  let buttons: HTMLButtonElement[] = [];

  const onKey = (event: KeyboardEvent, index: number) => {
    const step = event.key === "ArrowRight" || event.key === "ArrowDown" ? 1 : event.key === "ArrowLeft" || event.key === "ArrowUp" ? -1 : 0;
    if (!step) return;
    event.preventDefault();
    const next = (index + step + swatches.length) % swatches.length;
    choose(swatches[next].value);
    buttons[next]?.focus();
  };
</script>

<div role="radiogroup" aria-label={ariaLabel} class={cn("flex flex-wrap items-center gap-2", className)}>
  {#each swatches as swatch, i (swatch.value)}
    <button
      bind:this={buttons[i]}
      type="button"
      role="radio"
      aria-checked={isActive(swatch)}
      aria-label={swatch.name}
      title={swatch.name}
      tabindex={isActive(swatch) ? 0 : -1}
      data-state={isActive(swatch) ? "checked" : "unchecked"}
      style:background-color={swatch.value}
      class="relative grid size-8 shrink-0 place-items-center rounded-full border border-black/10 outline-none transition-transform hover:scale-110 focus-visible:ring-2 focus-visible:ring-zinc-400 focus-visible:ring-offset-2 motion-reduce:transition-none"
      onclick={() => choose(swatch.value)}
      onkeydown={(event) => onKey(event, i)}>
      {#if isActive(swatch)}
        <svg class="size-4 text-white drop-shadow" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5" /></svg>
      {/if}
    </button>
  {/each}

  {#if allowCustom}
    <label
      class="relative grid size-8 shrink-0 cursor-pointer place-items-center overflow-hidden rounded-full border border-dashed border-zinc-400 text-zinc-500 focus-within:ring-2 focus-within:ring-zinc-400 focus-within:ring-offset-2"
      title="Custom colour"
      style:background-color={isCustom ? current : undefined}>
      {#if isCustom}
        <svg class="size-4 text-white drop-shadow" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5" /></svg>
      {:else}
        <svg class="size-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M5 12h14M12 5v14" /></svg>
      {/if}
      <span class="sr-only">Custom colour</span>
      <input
        type="color"
        class="absolute inset-0 size-full cursor-pointer opacity-0"
        value={isCustom ? current : "#000000"}
        oninput={(event) => choose(event.currentTarget.value)}
        onchange={(event) => choose(event.currentTarget.value)} />
    </label>
  {/if}
</div>
