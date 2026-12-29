<script lang="ts">
  import type { FAQItem } from "@sv0/components/content/faq/types";
  import { usePropsBuilder } from "@sv0/components/utils/props";
  import { untrack } from "svelte";
  import Item from "./item.svelte";

  import { type WithOptionalChildren } from "@sv0/components/utils/props";

  let {
    items,
    multiple = false,
    ...rest
  }: {
    items: FAQItem[];
    multiple?: boolean;
  } & WithOptionalChildren = $props();

  // "border-muted/35  overflow-hidden rounded-lg border bg-black"

  const built = $derived(usePropsBuilder(rest).withClassMerge(""));

  // `defaultExpanded` seeds the state once; later `items` changes keep what the user opened.
  let expandedItems = $state<Set<string>>(
    untrack(() => new Set(items.filter((item) => item.defaultExpanded).map((item) => item.id)))
  );

  function handleToggle(itemId: string) {
    if (multiple) {
      if (expandedItems.has(itemId)) {
        expandedItems.delete(itemId);
      } else {
        expandedItems.add(itemId);
      }
      expandedItems = new Set(expandedItems);
    } else {
      if (expandedItems.has(itemId)) {
        expandedItems = new Set();
      } else {
        expandedItems = new Set([itemId]);
      }
    }
  }
</script>

<div class={built.class} {...rest}>
  <div class="space-y-4">
    {#each items as item, index (item.id)}
      <Item
        {item}
        {index}
        expanded={expandedItems.has(item.id)}
        onToggle={() => handleToggle(item.id)} />
    {/each}
  </div>
</div>
