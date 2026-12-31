<script lang="ts">
  import { Progress } from "../../../display/progress";
  import { cn } from "@sv0/components/utils/shadcn";
  import { ViewToggle, type TodoView } from "../view-toggle";

  /**
   * Board header: icon tile, title, "x of y completed" line, a progress bar with
   * percent and the layout toggle.
   *
   * @property title - Board title.
   * @property completed - Completed task count.
   * @property total - Total task count.
   * @property percent - Completion percent, 0 to 100.
   * @property view - Bindable layout (`list` or `grid`).
   * @property onviewchange - Called after the user switches layout.
   * @property class - Extra classes for the header.
   */
  let {
    title = "My Tasks",
    completed,
    total,
    percent,
    view = $bindable("list"),
    onviewchange,
    class: className
  }: {
    title?: string;
    completed: number;
    total: number;
    percent: number;
    view?: TodoView;
    onviewchange?: (view: TodoView) => void;
    class?: string;
  } = $props();
</script>

<header
  data-slot="todo-summary"
  class={cn(
    "border-border flex flex-wrap items-center gap-4 border-b px-5 py-4",
    className
  )}>
  <div class="flex min-w-0 items-center gap-3">
    <span
      aria-hidden="true"
      class="border-border bg-muted/60 text-foreground flex size-10 shrink-0 items-center justify-center rounded-xl border">
      <svg
        width="18"
        height="18"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="2"
        stroke-linecap="round"
        stroke-linejoin="round">
        <rect x="3" y="3" width="18" height="18" rx="3" /><path
          d="m9 12 2 2 4-4" />
      </svg>
    </span>
    <div class="min-w-0">
      <h2
        class="text-foreground truncate text-xl leading-tight font-bold tracking-tight">
        {title}
      </h2>
      <p data-slot="todo-summary-count" class="text-muted-foreground text-sm">
        {completed} of {total} completed
      </p>
    </div>
  </div>

  <div class="ml-auto flex items-center gap-4">
    <div class="flex items-center gap-3">
      <Progress
        value={percent}
        max={100}
        aria-label="Completion"
        class="bg-muted h-1.5 w-40 rounded-full" />
      <span
        data-slot="todo-summary-percent"
        class="text-muted-foreground w-10 text-sm tabular-nums">
        {percent}%
      </span>
    </div>
    <ViewToggle bind:value={view} onchange={onviewchange} />
  </div>
</header>
