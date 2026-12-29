<script lang="ts" generics="T,C extends SelectConfig<T>">
  import { Select, SelectRenderer } from "..";
  import Trigger from "../trigger.svelte";
  import type { SelectInstance, StateProxy } from "./instance.svelte";
  import type { SelectConfig } from "./types";

  let {
    proxy,
    config,
    instance
  }: {
    config: C;
    proxy: StateProxy<T>;
    instance: SelectInstance<T>;
  } = $props();

  /**
   * Report value changes, whether they come from the component or the caller, to the
   * `onValueChange` callback. The proxy is the single source of truth for the value.
   */
  $effect(() => {
    config.onValueChange?.(proxy.value);
  });
</script>

<Select.Root
  bind:ctx={instance.ctx}
  bind:value={() => proxy.value, (v) => (proxy.value = v)}
  placeholder={config.placeholder}
  multiple={config.multiple}
  open={config.open}
  disabled={config.disabled}
  required={config.required}
  name={config.name}
  width={config.width}
  class={config.class}>
  <Trigger
    size={config.trigger.size}
    width={config.trigger.width}
    intent={config.trigger.intent}
    class={config.trigger.class}
    children={config.trigger.children} />
  <Select.Content
    offset={config.content.offset}
    placement={config.content.placement || "bottom-end"}
    size={config.content.size}
    width={config.content.width}
    class={config.content.class}>
    <SelectRenderer nodes={config.content.nodes} />
  </Select.Content>
</Select.Root>
