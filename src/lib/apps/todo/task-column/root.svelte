<script lang="ts">
  import { cn } from "@sv0/components/utils/shadcn";
  import {
    columnStats,
    type Priority,
    type Task,
    type TaskStatus,
    type TaskStatusDefinition
  } from "@sv0/components/utils/todo";
  import { AddTask } from "../add-task";
  import { TaskItem } from "../task-item";
  import PlusIcon from "../../../icons/lucide/plus.svelte";
  import ChevronDownIcon from "../../../icons/lucide/chevron-down.svelte";

  /** Dot colour per column tone. */
  const dotClasses: Record<TaskStatusDefinition["tone"], string> = {
    violet: "bg-violet-500",
    amber: "bg-amber-500",
    green: "bg-emerald-500"
  };

  /**
   * One board column: header with dot, title and completed/total count, a
   * collapse toggle, the task rows and an inline add-task composer.
   *
   * @property status - Column definition (id, label, tone).
   * @property tasks - Every task on the board; the column filters to its own
   *   status.
   * @property ontoggle - Called with the task id when a checkbox is clicked.
   * @property onpriority - Called with the task id and new priority.
   * @property onadd - Called with title and priority when a new task is
   *   submitted.
   * @property class - Extra classes for the column card.
   */
  let {
    status,
    tasks,
    ontoggle,
    onpriority,
    onadd,
    class: className
  }: {
    status: TaskStatusDefinition;
    tasks: Task[];
    ontoggle?: (id: string) => void;
    onpriority?: (id: string, priority: Priority) => void;
    onadd?: (title: string, priority: Priority, status: TaskStatus) => void;
    class?: string;
  } = $props();

  let collapsed = $state(false);
  let composing = $state(false);

  const column = $derived(tasks.filter((task) => task.status === status.id));
  const stats = $derived(columnStats(tasks, status.id));

  /**
   * Hand a submitted title to the parent and keep the composer open for the next
   * task.
   *
   * @param title - Trimmed task title.
   * @param priority - Priority chosen in the composer.
   */
  const add = (title: string, priority: Priority) => {
    onadd?.(title, priority, status.id);
  };
</script>

<section
  data-slot="task-column"
  data-status={status.id}
  class={cn(
    "border-border bg-card flex flex-col overflow-hidden rounded-2xl border shadow-xs",
    className
  )}>
  <header class="bg-muted/40 flex items-center gap-2 px-4 py-3">
    <span
      class={cn("size-2.5 shrink-0 rounded-full", dotClasses[status.tone])}
      aria-hidden="true"></span>
    <h3 class="text-foreground text-lg font-bold tracking-tight">
      {status.label}
    </h3>
    <span data-slot="task-column-count" class="text-muted-foreground text-sm">
      {stats.completed}/{stats.total}
    </span>
    <div class="ml-auto flex items-center gap-1">
      <button
        type="button"
        aria-label={collapsed
          ? `Expand ${status.label}`
          : `Collapse ${status.label}`}
        aria-expanded={!collapsed}
        onclick={() => (collapsed = !collapsed)}
        class="text-muted-foreground hover:bg-muted hover:text-foreground flex size-7 items-center justify-center rounded-md transition-colors">
        <ChevronDownIcon
          class={cn(
            "size-4 transition-transform duration-300",
            collapsed && "-rotate-90"
          )} />
      </button>
      <button
        type="button"
        aria-label={`Add task to ${status.label}`}
        onclick={() => (composing = true)}
        class="text-muted-foreground hover:bg-muted hover:text-foreground flex size-7 items-center justify-center rounded-md transition-colors">
        <PlusIcon class="size-4" />
      </button>
    </div>
  </header>

  {#if !collapsed}
    <ul data-slot="task-column-list" class="flex flex-col">
      {#each column as task (task.id)}
        <TaskItem {task} {ontoggle} {onpriority} />
      {:else}
        <li class="text-muted-foreground px-4 py-6 text-center text-sm">
          No tasks here yet.
        </li>
      {/each}
    </ul>

    {#if composing}
      <AddTask onsubmit={add} oncancel={() => (composing = false)} />
    {:else}
      <button
        type="button"
        data-slot="task-column-add"
        onclick={() => (composing = true)}
        class="text-muted-foreground hover:text-foreground border-border hover:bg-muted/40 flex items-center gap-2 border-t px-4 py-3 text-left text-base transition-colors">
        <PlusIcon class="size-4" />
        Add task
      </button>
    {/if}
  {/if}
</section>
