<script lang="ts">
  import { TaskItem } from "./index";
  import type { Priority, Task } from "@sv0/components/utils/todo";

  let {
    id = "task",
    title = "Task",
    priority = "medium",
    completed = false
  }: {
    id?: string;
    title?: string;
    priority?: Priority;
    completed?: boolean;
  } = $props();

  const task = $derived<Task>({
    id,
    title,
    priority,
    status: "todo",
    completed
  });

  /**
   * Append an event to the document log so tests can assert on it.
   *
   * @param entry - Text describing the event.
   */
  const log = (entry: string) => {
    document.body.dataset.log = `${document.body.dataset.log ?? ""} ${entry}`;
  };
</script>

<TaskItem
  {task}
  ontoggle={(taskId) => log(`toggle:${taskId}`)}
  onpriority={(taskId, next) => log(`priority:${taskId}:${next}`)} />
