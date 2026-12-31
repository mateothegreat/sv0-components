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
    <span data-testid="trigger">Trigger</span>
  </Popover.Trigger>
  <Popover.Content>
    <div data-testid="content">Content</div>
  </Popover.Content>
</Popover.Root>
<button data-testid="outside">Outside</button>
