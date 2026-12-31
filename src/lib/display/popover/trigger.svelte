<script lang="ts">
  import { getContext } from "svelte";
  import type { PopoverContext, TriggerProps } from "./types";

  let { children }: TriggerProps = $props();

  const context = getContext<PopoverContext>("popover");

  /**
   * Whether the popover was open when the interaction started. The content's outside-click
   * handler closes it before this button's click handler runs.
   */
  let wasOpen = false;

  const remember = () => {
    wasOpen = context.state === "open";
  };

  const handleClick = () => {
    if (!wasOpen) {
      context.toggle();
    } else if (context.state === "open") {
      context.close();
    }
    wasOpen = false;
  };
</script>

<!-- The button is the positioning reference for Popover.Content. -->
<button
  type="button"
  aria-haspopup="dialog"
  aria-expanded={context.state === "open"}
  {@attach (node) => {
    context.triggerNode = node;
  }}
  onpointerdown={remember}
  onkeydown={(event) => {
    remember();
    if (event.key === "Escape") context.close();
  }}
  onclick={handleClick}>
  {@render children()}
</button>
