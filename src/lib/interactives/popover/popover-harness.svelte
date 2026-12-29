<script lang="ts">
  import { Popover } from "./index";

  let {
    open = false,
    onOpen,
    onClose
  }: {
    open?: boolean;
    onOpen?: () => void;
    onClose?: () => void;
  } = $props();
</script>

<Popover.Root {open} {onOpen} {onClose}>
  <Popover.Trigger>
    {#snippet children(attrs)}
      <button {...attrs} data-testid="trigger">Trigger</button>
    {/snippet}
  </Popover.Trigger>
  <Popover.Content portal={false}>
    <div data-testid="content">Content</div>
  </Popover.Content>
</Popover.Root>
<button data-testid="outside">Outside</button>
