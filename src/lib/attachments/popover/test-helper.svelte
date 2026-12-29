<script lang="ts">
  import { Popover } from "../../interactives/popover/index";
  import type { ContentProps } from "../../interactives/popover/types";

  let {
    testType = "basic",
    isOpen = false,
    side = "bottom",
    align = "center",
    customClass = "",
    onOpen = () => {},
    onClose = () => {}
  }: {
    testType?: "basic" | "trigger-only" | "content-only";
    isOpen?: boolean;
    side?: string;
    align?: string;
    customClass?: string;
    onOpen?: () => void;
    onClose?: () => void;
  } = $props();

  // Tests pass out-of-range values on purpose, so `side`/`align` stay `string` above.
  const contentSide = $derived(side as ContentProps["side"]);
  const contentAlign = $derived(align as ContentProps["align"]);
</script>

{#if testType === "basic"}
  <Popover.Root open={isOpen} {onOpen} {onClose}>
    {#snippet children()}
      <Popover.Trigger>
        {#snippet children(attrs)}
          <button {...attrs} data-testid="trigger-button">Test Trigger</button>
        {/snippet}
      </Popover.Trigger>
      <Popover.Content side={contentSide} align={contentAlign} class={customClass} portal={false}>
        {#snippet children()}
          <div data-testid="popover-content">Test Content</div>
        {/snippet}
      </Popover.Content>
    {/snippet}
  </Popover.Root>
{:else if testType === "trigger-only"}
  <Popover.Root>
    {#snippet children()}
      <Popover.Trigger>
        {#snippet children(attrs)}
          <button {...attrs} data-testid="trigger-only-button">Trigger Only</button>
        {/snippet}
      </Popover.Trigger>
    {/snippet}
  </Popover.Root>
{:else if testType === "content-only"}
  <Popover.Root open={isOpen}>
    {#snippet children()}
      <Popover.Content side={contentSide} align={contentAlign} class={customClass} portal={false}>
        {#snippet children()}
          <div data-testid="content-only">Content Only</div>
        {/snippet}
      </Popover.Content>
    {/snippet}
  </Popover.Root>
{/if}
