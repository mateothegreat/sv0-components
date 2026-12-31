<script lang="ts">
  import { setContext } from "svelte";
  import type { PopoverContext, PopoverState, RootProps } from "./types";

  let { children, open = false, onOpen, onClose }: RootProps = $props();

  let popoverState = $derived<PopoverState>(open ? "open" : "closed");

  const openPopover = () => {
    popoverState = "open";
    onOpen?.();
  };

  const closePopover = () => {
    popoverState = "closed";
    onClose?.();
  };

  const togglePopover = () => {
    if (popoverState === "open") {
      closePopover();
    } else {
      openPopover();
    }
  };

  setContext<PopoverContext>("popover", {
    get state() {
      return popoverState;
    },
    open: openPopover,
    close: closePopover,
    toggle: togglePopover,
    triggerNode: undefined
  });

  // Follow the controlled `open` prop. Only state is set here: callbacks fire for user actions, not
  // for the initial mount or for changes the parent made itself.
  $effect(() => {
    popoverState = open ? "open" : "closed";
  });
</script>

{@render children()}
