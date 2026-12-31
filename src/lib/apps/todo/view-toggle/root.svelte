<script lang="ts">
  import { cn } from "@sv0/components/utils/shadcn";
  import type { TodoView } from "./types";

  /**
   * Segmented control that switches the board between stacked columns (`list`)
   * and side by side columns (`grid`). Each option is a radio with an accessible
   * name.
   *
   * @property value - Bindable selected view.
   * @property onchange - Called with the new view after the user picks one.
   * @property class - Extra classes for the track.
   */
  let {
    value = $bindable("list"),
    onchange,
    class: className
  }: {
    value?: TodoView;
    onchange?: (view: TodoView) => void;
    class?: string;
  } = $props();

  const options: { id: TodoView; label: string }[] = [
    { id: "grid", label: "Grid view" },
    { id: "list", label: "List view" }
  ];

  /**
   * Select a view and notify the parent.
   *
   * @param next - The view the user clicked.
   */
  const select = (next: TodoView) => {
    value = next;
    onchange?.(next);
  };
</script>

<div
  role="radiogroup"
  aria-label="Layout"
  data-slot="view-toggle"
  class={cn(
    "border-border bg-card inline-flex items-center gap-1 rounded-lg border p-1 shadow-xs",
    className
  )}>
  {#each options as option (option.id)}
    <button
      type="button"
      role="radio"
      aria-label={option.label}
      aria-checked={value === option.id}
      data-view={option.id}
      onclick={() => select(option.id)}
      class={cn(
        "flex size-7 items-center justify-center rounded-md transition-colors",
        value === option.id
          ? "bg-muted text-foreground"
          : "text-muted-foreground hover:text-foreground"
      )}>
      {#if option.id === "grid"}
        <svg
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
          aria-hidden="true">
          <rect x="3" y="3" width="7" height="7" rx="1" /><rect
            x="14"
            y="3"
            width="7"
            height="7"
            rx="1" /><rect x="3" y="14" width="7" height="7" rx="1" /><rect
            x="14"
            y="14"
            width="7"
            height="7"
            rx="1" />
        </svg>
      {:else}
        <svg
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
          aria-hidden="true">
          <path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01" />
        </svg>
      {/if}
    </button>
  {/each}
</div>
