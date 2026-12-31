<script lang="ts">
  import { Checkbox } from "../../../forms/checkbox";
  import { cn } from "@sv0/components/utils/shadcn";
  import type { Priority, Task } from "@sv0/components/utils/todo";
  import { PrioritySelect } from "../priority-select";

  /**
   * One row in a task column: drag handle, completion checkbox, title and
   * priority picker. Completed tasks show the title struck through.
   *
   * @property task - The task to render.
   * @property ontoggle - Called with the task id when the checkbox is clicked.
   * @property onpriority - Called with the task id and the newly picked priority.
   * @property class - Extra classes for the row.
   */
  let {
    task,
    ontoggle,
    onpriority,
    class: className
  }: {
    task: Task;
    ontoggle?: (id: string) => void;
    onpriority?: (id: string, priority: Priority) => void;
    class?: string;
  } = $props();
</script>

<li
  data-slot="task-item"
  data-completed={task.completed}
  class={cn(
    "group border-border flex items-center gap-3 border-t px-4 py-3.5 first:border-t-0",
    className
  )}>
  <span
    aria-hidden="true"
    class="text-muted-foreground/60 flex shrink-0 cursor-grab opacity-60 transition-opacity group-hover:opacity-100">
    <svg width="10" height="16" viewBox="0 0 10 16" fill="currentColor">
      <circle cx="2" cy="3" r="1.25" /><circle cx="8" cy="3" r="1.25" />
      <circle cx="2" cy="8" r="1.25" /><circle cx="8" cy="8" r="1.25" />
      <circle cx="2" cy="13" r="1.25" /><circle cx="8" cy="13" r="1.25" />
    </svg>
  </span>

  <Checkbox
    aria-label={`Mark "${task.title}" as ${task.completed ? "not done" : "done"}`}
    checked={task.completed}
    onCheckedChange={() => ontoggle?.(task.id)}
    class="size-5 rounded-md" />

  <span
    data-slot="task-title"
    class={cn(
      "min-w-0 flex-1 truncate text-base transition-colors",
      task.completed ? "text-muted-foreground line-through" : "text-foreground"
    )}>
    {task.title}
  </span>

  <PrioritySelect
    value={task.priority}
    onchange={(priority) => onpriority?.(task.id, priority)} />
</li>
