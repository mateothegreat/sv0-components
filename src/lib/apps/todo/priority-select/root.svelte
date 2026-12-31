<script lang="ts">
  import { DropdownMenu } from "@sv0/components/display/dropdown-menu";
  import CheckIcon from "../../../icons/lucide/check.svelte";
  import { PriorityBadge } from "../priority-badge";
  import { cn } from "@sv0/components/utils/shadcn";
  import {
    PRIORITIES,
    PRIORITY_LABELS,
    isPriority,
    type Priority
  } from "@sv0/components/utils/todo";
  import { DropdownMenu as DropdownMenuPrimitive } from "bits-ui";

  /**
   * Dropdown that shows the current priority as a badge and lets the user pick
   * another one. The checked option is marked with a check on the right.
   *
   * @property value - Bindable selected priority.
   * @property onchange - Called with the new priority after the user picks one.
   * @property disabled - Blocks opening the menu.
   * @property class - Extra classes for the trigger button.
   */
  let {
    value = $bindable("medium"),
    onchange,
    disabled = false,
    class: className
  }: {
    value?: Priority;
    onchange?: (priority: Priority) => void;
    disabled?: boolean;
    class?: string;
  } = $props();

  let open = $state(false);

  /**
   * Apply a picked value from the radio group and notify the parent.
   *
   * @param next - Raw value from bits-ui; ignored unless it is a known priority.
   */
  const pick = (next: string) => {
    if (!isPriority(next)) return;
    value = next;
    onchange?.(next);
  };
</script>

<DropdownMenu.Root bind:open>
  <DropdownMenu.Trigger
    {disabled}
    data-slot="priority-select-trigger"
    aria-label={`Priority: ${PRIORITY_LABELS[value]}`}
    class={cn(
      "focus-visible:ring-ring/50 rounded-full outline-none focus-visible:ring-2 disabled:opacity-50",
      className
    )}>
    <PriorityBadge priority={value} />
  </DropdownMenu.Trigger>
  <DropdownMenu.Content align="end" class="min-w-32">
    <DropdownMenuPrimitive.RadioGroup {value} onValueChange={pick}>
      {#each PRIORITIES as priority (priority)}
        <DropdownMenuPrimitive.RadioItem
          value={priority}
          data-slot="priority-select-item"
          class="focus:bg-accent focus:text-accent-foreground relative flex cursor-default items-center gap-2 rounded-sm py-1.5 pr-2 pl-2 text-base outline-hidden select-none">
          {#snippet children({ checked })}
            <span class="flex-1">{PRIORITY_LABELS[priority]}</span>
            {#if checked}
              <CheckIcon class="size-4" />
            {/if}
          {/snippet}
        </DropdownMenuPrimitive.RadioItem>
      {/each}
    </DropdownMenuPrimitive.RadioGroup>
  </DropdownMenu.Content>
</DropdownMenu.Root>
