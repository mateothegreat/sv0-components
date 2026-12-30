<script lang="ts">
  import { Popover } from "../index";
</script>

<Popover.Root>
  {#snippet children()}
    <Popover.Trigger>
      {#snippet children(attrs)}
        <button {...attrs} data-testid="default-trigger">Open</button>
      {/snippet}
    </Popover.Trigger>
    <Popover.Content>
      {#snippet children()}
        <div data-testid="default-content">Rendered with default props</div>
      {/snippet}
    </Popover.Content>
  {/snippet}
</Popover.Root>
