<script lang="ts">
  import { cn } from "../../utils";
  import type { WithOptionalClass } from "@sv0/components/utils/props";
  import type { Snippet } from "svelte";
  import { Popover } from "../../interactives/popover/index";
  import { filterModels, nextIndex } from "./filter";
  import ProviderMark from "./provider-mark.svelte";
  import type { ModelEffort, ModelOption } from "./types";

  /**
   * Model name that opens a searchable list in a popover. Each row shows the provider mark, name,
   * description, and a check on the selected model. An optional Effort row sits under the list.
   * Pick with the mouse, or with the arrow keys and Enter. Escape closes it.
   */
  let {
    models,
    value = $bindable(""),
    onValueChange,
    effort = $bindable(undefined),
    efforts = [],
    effortLabel = "Effort",
    onEffortChange,
    placeholder = "Select a model",
    searchable = false,
    searchPlaceholder = "Search models",
    emptyText = "No models match",
    detail,
    icon,
    class: className
  }: WithOptionalClass & {
    /** Models to choose from. */
    models: ModelOption[];
    /** Id of the selected model (bindable). */
    value?: string;
    /** Called with the new id when a model is chosen. */
    onValueChange?: (id: string) => void;
    /** Value of the selected effort level (bindable). */
    effort?: string;
    /** Effort levels. The Effort row is shown when there are any. */
    efforts?: ModelEffort[];
    /** Label on the left of the effort row. @default "Effort" */
    effortLabel?: string;
    /** Called with the new effort value. */
    onEffortChange?: (value: string) => void;
    /** Trigger text when nothing is selected. @default "Select a model" */
    placeholder?: string;
    /** Show a search field above the list. @default false */
    searchable?: boolean;
    /** Placeholder for the search field. @default "Search models" */
    searchPlaceholder?: string;
    /** Text shown when the search matches nothing. @default "No models match" */
    emptyText?: string;
    /** Muted label after the name on the trigger, e.g. the effort level ("Xhigh"). Overrides the effort label there. */
    detail?: string;
    /** Icon drawn before each name. Defaults to the provider mark. Receives the model. */
    icon?: Snippet<[ModelOption]>;
  } = $props();

  let open = $state(false);
  let query = $state("");
  let active = $state(0);

  const visible = $derived(filterModels(models, query));
  const selected = $derived(models.find((model) => model.id === value));
  const selectedEffort = $derived(efforts.find((level) => level.value === effort) ?? efforts[0]);
  const triggerDetail = $derived(detail ?? selectedEffort?.label);

  const choose = (model: ModelOption) => {
    value = model.id;
    onValueChange?.(model.id);
    open = false;
    query = "";
  };

  const pickEffort = (level: ModelEffort) => {
    effort = level.value;
    onEffortChange?.(level.value);
  };

  const onKeydown = (event: KeyboardEvent) => {
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      active = nextIndex(active, visible.length, event.key === "ArrowDown" ? 1 : -1);
    } else if (event.key === "Enter") {
      event.preventDefault();
      const model = visible[active];
      if (model) choose(model);
    } else if (event.key === "Escape") {
      event.preventDefault();
      open = false;
    }
  };
</script>

<div data-slot="model-picker" class={cn("relative inline-flex", className)}>
  <Popover.Root open={open} onOpen={() => (open = true)} onClose={() => (open = false)}>
    {#snippet children()}
      <Popover.Trigger>
        {#snippet children(attrs)}
          <button
            {...attrs}
            type="button"
            data-slot="model-picker-trigger"
            data-state={open ? "open" : "closed"}
            class={`inline-flex h-8 cursor-pointer items-center gap-2 rounded-lg px-2.5 text-sm font-medium text-foreground transition-colors hover:bg-foreground/10 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none ${open ? "bg-foreground/10" : "bg-transparent"}`}>
            {#if selected}
              <span class="flex size-4 shrink-0 items-center justify-center" aria-hidden="true">
                {#if icon}{@render icon(selected)}{:else}<ProviderMark provider={selected.provider} />{/if}
              </span>
            {/if}
            <span class={selected ? "" : "text-muted-foreground"}>{selected?.name ?? placeholder}</span>
            {#if triggerDetail}<span class="text-muted-foreground">{triggerDetail}</span>{/if}
            <svg class={`size-3.5 text-muted-foreground transition-transform duration-150 ${open ? "rotate-180" : ""}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6" /></svg>
          </button>
        {/snippet}
      </Popover.Trigger>
      <Popover.Content side="bottom" align="start" portal={false} class="w-80 max-w-none rounded-2xl border-border bg-card p-2 ">
        {#snippet children()}
          <div data-slot="model-picker-list" class="flex flex-col">
            {#if searchable}
              <input
                type="search"
                bind:value={query}
                oninput={() => (active = 0)}
                onkeydown={onKeydown}
                placeholder={searchPlaceholder}
                aria-label={searchPlaceholder}
                class="mb-1 h-8 rounded-md bg-muted px-2 text-sm text-foreground outline-none placeholder:text-muted-foreground" />
            {/if}
            <ul role="listbox" aria-label={placeholder} class="max-h-80 overflow-y-auto">
              {#each visible as model, i (model.id)}
                <li
                  role="option"
                  aria-selected={model.id === value}
                  data-active={i === active}
                  onpointerenter={() => (active = i)}
                  onclick={() => choose(model)}
                  onkeydown={(event) => event.key === "Enter" && choose(model)}
                  tabindex="-1"
                  class={cn(
                    "flex cursor-pointer items-center gap-3 rounded-xl px-3 py-2",
                    model.id === value ? "bg-primary/10" : i === active ? "bg-foreground/5" : ""
                  )}>
                  <span class="flex size-4 shrink-0 items-center justify-center" aria-hidden="true">
                    {#if icon}{@render icon(model)}{:else}<ProviderMark provider={model.provider} />{/if}
                  </span>
                  <span class="min-w-0 flex-1">
                    <span class={cn("block truncate text-sm leading-5", model.id === value ? "text-primary" : "text-foreground")}>{model.name}</span>
                    {#if model.description}<span class="block truncate text-xs leading-4 text-muted-foreground">{model.description}</span>{/if}
                  </span>
                  {#if model.id === value}
                    <svg class="size-4 shrink-0 text-primary" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.25" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5" /></svg>
                  {/if}
                </li>
              {:else}
                <li class="px-3 py-4 text-center text-sm text-muted-foreground">{emptyText}</li>
              {/each}
            </ul>

            {#if efforts.length > 0}
              <div class="mt-1 border-t border-border px-2 pt-3 pb-1">
                <div class="mb-2 flex items-center justify-between text-sm">
                  <span class="text-muted-foreground">{effortLabel}</span>
                  {#if selectedEffort?.hint}<span class="text-sm text-muted-foreground">{selectedEffort.hint}</span>{/if}
                </div>
                <div role="radiogroup" aria-label={effortLabel} class="flex items-center gap-1 rounded-xl bg-foreground/5 p-1">
                  {#each efforts as level (level.value)}
                    <button
                      type="button"
                      role="radio"
                      aria-checked={level.value === selectedEffort?.value}
                      onclick={() => pickEffort(level)}
                      class={cn(
                        "h-8 flex-1 rounded-lg text-sm transition-colors",
                        level.value === selectedEffort?.value ? "bg-primary/15 text-primary" : "text-muted-foreground hover:text-foreground"
                      )}>{level.label}</button>
                  {/each}
                </div>
              </div>
            {/if}
          </div>
        {/snippet}
      </Popover.Content>
    {/snippet}
  </Popover.Root>
</div>
