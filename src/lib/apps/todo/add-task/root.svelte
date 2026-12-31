<script lang="ts">
  import { cn } from "@sv0/components/utils/shadcn";
  import type { Priority } from "@sv0/components/utils/todo";
  import { PrioritySelect } from "../priority-select";
  import CheckIcon from "../../../icons/lucide/check.svelte";

  /**
   * Inline composer for a new task: text field, priority picker and a confirm
   * button. Enter submits, Escape cancels. The title clears after a submit; the
   * priority stays.
   *
   * @property onsubmit - Called with the trimmed title and chosen priority. Blank
   *   titles are ignored.
   * @property oncancel - Called when the user presses Escape or the cancel
   *   button.
   * @property placeholder - Placeholder for the text field.
   * @property priority - Initial priority (bindable).
   * @property class - Extra classes for the row.
   */
  let {
    onsubmit,
    oncancel,
    placeholder = "New task...",
    priority = $bindable("medium"),
    class: className
  }: {
    onsubmit?: (title: string, priority: Priority) => void;
    oncancel?: () => void;
    placeholder?: string;
    priority?: Priority;
    class?: string;
  } = $props();

  let title = $state("");
  const canSubmit = $derived(title.trim().length > 0);

  /**
   * Submit the current title when it is not blank, then clear the field.
   */
  const submit = () => {
    if (!canSubmit) return;
    onsubmit?.(title.trim(), priority);
    title = "";
  };

  /**
   * Keyboard handling: Enter submits and Escape cancels.
   *
   * @param event - The keydown event from the text field.
   */
  const onkeydown = (event: KeyboardEvent) => {
    if (event.key === "Enter") {
      event.preventDefault();
      submit();
    } else if (event.key === "Escape") {
      event.preventDefault();
      oncancel?.();
    }
  };
</script>

<div
  data-slot="add-task"
  class={cn(
    "border-border flex items-center gap-3 border-t px-4 py-3",
    className
  )}>
  <span class="size-5 shrink-0" aria-hidden="true"></span>
  <input
    data-slot="add-task-input"
    type="text"
    aria-label="New task title"
    {placeholder}
    bind:value={title}
    {onkeydown}
    class="placeholder:text-muted-foreground min-w-0 flex-1 bg-transparent text-base outline-none" />

  <PrioritySelect bind:value={priority} />

  <button
    type="button"
    data-slot="add-task-submit"
    aria-label="Add task"
    disabled={!canSubmit}
    onclick={submit}
    class="bg-muted-foreground/60 text-background enabled:bg-foreground enabled:hover:bg-foreground/80 flex size-7 shrink-0 items-center justify-center rounded-md transition-colors disabled:cursor-not-allowed disabled:opacity-60">
    <CheckIcon class="size-4" />
  </button>
</div>
