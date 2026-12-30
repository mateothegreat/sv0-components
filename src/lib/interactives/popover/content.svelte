<script lang="ts">
  import { getContext } from "svelte";
  import type { Attachment } from "svelte/attachments";
  import { fade } from "svelte/transition";
  import { popover } from "../../attachments/popover/popover.svelte";
  import Portal from "../../display/portal/root.svelte";
  import type { ContentProps, PopoverContext } from "./types";

  let {
    children,
    portal = true,
    side = "bottom",
    align = "center",
    class: classNames = "",
    motion = fade
  }: ContentProps = $props();

  const context = getContext<PopoverContext>("popover");

  // The trigger toggles on its own; closing here as well would reopen the popover.
  const closeOnOutsideClick: Attachment<HTMLElement> = (node) => {
    const onClick = (event: MouseEvent) => {
      const target = event.target as Node;
      if (
        !event.defaultPrevented &&
        !node.contains(target) &&
        !context.triggerNode?.contains(target)
      ) {
        context.close();
      }
    };

    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  };

  // Positioning is handled by the popover attachment, which flips and shifts the content to stay
  // on screen. It is attached once the trigger has rendered its reference node.
  const positioned: Attachment<HTMLElement> = (node) => {
    const reference = context.triggerNode;
    if (!reference) return;
    return popover(node, { reference, side, align, offset: 8, padding: 8 }).destroy;
  };

  const combinedClasses = $derived(
    [
    "absolute z-10",
    "w-screen max-w-xs sm:max-w-sm md:max-w-md lg:max-w-lg",
    "bg-white dark:bg-gray-800",
    "border border-gray-200 dark:border-gray-700",
    "rounded-lg shadow-lg",
    ...(Array.isArray(classNames) ? classNames : [classNames])
  ]
    .join(" ")
    .trim()
  );

</script>

{#if context.state === "open"}
  {#if portal}
    <Portal>
      <div
        class={combinedClasses}
        {@attach positioned}
        {@attach closeOnOutsideClick}
        transition:motion
        role="dialog"
        aria-modal="true">
        {@render children()}
      </div>
    </Portal>
  {:else}
    <div
      class={combinedClasses}
      {@attach positioned}
      {@attach closeOnOutsideClick}
      transition:motion
      role="dialog"
      aria-modal="true">
      {@render children()}
    </div>
  {/if}
{/if}
