<script lang="ts">
  import { cn } from "@sv0/components/utils/shadcn";
  import {
    STATUSES,
    completionStats,
    createTask,
    moveTask,
    removeTask,
    setTaskPriority,
    toggleTask,
    type Priority,
    type Task,
    type TaskStatus
  } from "@sv0/components/utils/todo";
  import { TaskColumn } from "../task-column";
  import { TodoSummary } from "../todo-summary";
  import type { TodoView } from "../view-toggle";

  let nextId = 0;

  /**
   * Make an id that is unique within this page session.
   *
   * @returns A new task id.
   */
  const makeId = (): string => {
    nextId += 1;
    return `task-${Date.now().toString(36)}-${nextId}`;
  };

  /**
   * Complete board: summary header plus one column per status. Owns no data of
   * its own; every change goes through the pure helpers in `utils/todo`,
   * reassigns `tasks` and calls `onchange`.
   *
   * @property tasks - Bindable task list.
   * @property view - Bindable layout: `list` stacks columns, `grid` puts them
   *   side by side.
   * @property title - Heading shown in the summary.
   * @property onchange - Called with the next task list after every change.
   * @property class - Extra classes for the board wrapper.
   */
  let {
    tasks = $bindable([]),
    view = $bindable("list"),
    title = "My Tasks",
    onchange,
    class: className
  }: {
    tasks?: Task[];
    view?: TodoView;
    title?: string;
    onchange?: (tasks: Task[]) => void;
    class?: string;
  } = $props();

  const stats = $derived(completionStats(tasks));

  /**
   * Replace the task list and notify the parent.
   *
   * @param next - The new list.
   */
  const commit = (next: Task[]) => {
    tasks = next;
    onchange?.(next);
  };

  /**
   * Flip a task's completed flag.
   *
   * @param id - Task id.
   */
  const handleToggle = (id: string) => commit(toggleTask(tasks, id));

  /**
   * Apply a new priority to a task.
   *
   * @param id - Task id.
   * @param priority - New priority.
   */
  const handlePriority = (id: string, priority: Priority) =>
    commit(setTaskPriority(tasks, id, priority));

  /**
   * Create a task in a column. Blank titles are ignored.
   *
   * @param text - Task title.
   * @param priority - Task priority.
   * @param status - Column to add the task to.
   */
  const handleAdd = (text: string, priority: Priority, status: TaskStatus) => {
    const task = createTask({ id: makeId(), title: text, priority, status });
    if (task) commit([...tasks, task]);
  };

  /**
   * Move a task to another column. Exposed for hosts that wire drag and drop.
   *
   * @param id - Task id.
   * @param status - Destination column.
   */
  export const handleMove = (id: string, status: TaskStatus) =>
    commit(moveTask(tasks, id, status));

  /**
   * Delete a task. Exposed for hosts that add a delete action.
   *
   * @param id - Task id.
   */
  export const handleRemove = (id: string) => commit(removeTask(tasks, id));
</script>

<section
  data-slot="todo-board"
  class={cn(
    "border-border bg-card overflow-hidden rounded-3xl border shadow-sm",
    className
  )}>
  <TodoSummary
    {title}
    completed={stats.completed}
    total={stats.total}
    percent={stats.percent}
    bind:view />

  <div
    data-slot="todo-board-columns"
    data-view={view}
    class={cn(
      "grid gap-4 p-4",
      view === "grid" ? "md:grid-cols-3" : "mx-auto max-w-3xl grid-cols-1"
    )}>
    {#each STATUSES as status (status.id)}
      <TaskColumn
        {status}
        {tasks}
        ontoggle={handleToggle}
        onpriority={handlePriority}
        onadd={handleAdd} />
    {/each}
  </div>
</section>
