<script lang="ts" generics="T">
  import { usePropsBuilder } from "@sv0/components/utils/props";
  import { untrack } from "svelte";
  import { provideSelect, type SelectState } from "./state.svelte";
  import type { SelectRootProps } from "./types";

  let {
    value = $bindable(),
    ctx = $bindable(),
    ...rest
  }: SelectRootProps<T> & {
    ctx?: SelectState<T>;
  } = $props();

  const built = $derived(usePropsBuilder(rest).withClassMerge());

  // Seed the context with the initial props so that the first (and server) render is
  // correct. The effects below keep it in sync afterwards.
  const select = provideSelect<T>({
    get value() {
      return value;
    },
    get disabled() {
      return built.disabled;
    },
    get required() {
      return built.required;
    },
    get name() {
      return built.name;
    },
    get open() {
      return built.open;
    },
    get multiple() {
      return built.multiple;
    },
    get placeholder() {
      return built.placeholder;
    },
    setter: (v) => (value = v)
  });
  ctx = select;

  $effect.pre(() => {
    select.disabled = built.disabled ?? false;
    select.required = built.required ?? false;
    select.name = built.name;
    select.multiple = built.multiple ?? false;
    select.placeholder = built.placeholder;
  });

  // Separate so that unrelated prop changes do not reset the open state.
  const openProp = $derived(rest.open);
  $effect.pre(() => {
    if (openProp !== undefined) select.open = openProp;
  });

  // Sync external changes -> internal state. `onValueChange` reports changes only, so the
  // value the select mounted with is not one.
  let reported = untrack(() => value);
  $effect(() => {
    const next = value;
    untrack(() => {
      select.value = next;
      if (next === reported) return;
      reported = next;
      built.onValueChange?.(next);
    });
  });

  const currentValue = $derived(select.value);
</script>

<!-- Hidden input for form submission -->
{#if built.name}
  {#if built.multiple && Array.isArray(currentValue)}
    {#if currentValue.length === 0}
      <input
        type="hidden"
        name={built.name}
        value=""
        disabled={built.disabled}
        required={built.required} />
    {:else}
      {#each currentValue as val}
        <input
          type="hidden"
          name={built.name}
          value={val}
          disabled={built.disabled}
          required={built.required} />
      {/each}
    {/if}
  {:else}
    <input
      type="hidden"
      name={built.name}
      value={currentValue}
      disabled={built.disabled}
      required={built.required} />
  {/if}
{/if}

{@render built.children?.()}
