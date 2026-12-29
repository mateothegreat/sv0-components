<script lang="ts">
  import {
    usePropsBuilder,
    type WithOptionalClass
  } from "@sv0/components/utils/props";
  import { getContext } from "svelte";
  import type { PopoverContext, TriggerProps } from "./types";
  const {
    ...rest
  }: {
    open?: boolean;
    onOpen?: () => void;
    onClose?: () => void;
    children?: TriggerProps["children"];
  } & WithOptionalClass = $props();

  const built = $derived(usePropsBuilder(rest).withClassMerge());
  const context = getContext<PopoverContext>("popover");
</script>

<!--
  The wrapper only catches clicks and Escape bubbling up from the child, which is the one
  interactive element. Spread the snippet argument onto it for the ARIA state.
-->
<div
  {@attach (node) => {
    context.triggerNode = node;
  }}
  role="presentation"
  onclick={context.toggle}
  onkeydown={(e) => e.key === "Escape" && context.close()}>
  {@render built.children?.({
    "aria-haspopup": "dialog",
    "aria-expanded": context.state === "open"
  })}
</div>
