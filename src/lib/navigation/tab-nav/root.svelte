<script lang="ts" generics="T">
  import { usePropsBuilder } from "@sv0/components/utils/props";
  import { getComponentContext } from "./context.svelte";
  import type { TabNavProps } from "./types";

  let {
    selected = $bindable<T>(),
    class: className,
    ...rest
  }: TabNavProps<T> = $props();

  const built = $derived(
    usePropsBuilder({ class: className, ...rest }).withClassMerge(
      "flex w-full items-center text-sm bg-tab-nav-background rounded-lg overflow-hidden"
    )
  );

  // Create context for child components
  const context = getComponentContext<T>(selected);

  $effect(() => {
    selected = context.context.selected as T;
  });
</script>

<div class={built.class} role="tablist" {...rest}>
  {#if built.children}
    {@render built.children()}
  {/if}
</div>
