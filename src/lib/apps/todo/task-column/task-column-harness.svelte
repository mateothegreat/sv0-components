<script lang="ts">
  import { TaskColumn } from "./index";
  import {
    STATUSES,
    type Priority,
    type Task,
    type TaskStatus
  } from "@sv0/components/utils/todo";

  let { status = "todo" }: { status?: TaskStatus } = $props();

  const tasks: Task[] = [
    {
      id: "1",
      title: "Write tests",
      priority: "high",
      status: "todo",
      completed: true
    },
    {
      id: "2",
      title: "Review PRs",
      priority: "low",
      status: "todo",
      completed: false
    },
    {
      id: "3",
      title: "Ship",
      priority: "medium",
      status: "done",
      completed: true
    }
  ];
  const definition = $derived(
    STATUSES.find((entry) => entry.id === status) ?? STATUSES[0]
  );

  /**
   * Append an event to the document log so tests can assert on it.
   *
   * @param entry - Text describing the event.
   */
  const log = (entry: string) => {
    document.body.dataset.log = `${document.body.dataset.log ?? ""} ${entry}`;
  };

  /**
   * Log a submitted task with its column.
   *
   * @param title - Title typed by the user.
   * @param priority - Chosen priority.
   * @param column - Column the composer belongs to.
   */
  const onadd = (title: string, priority: Priority, column: TaskStatus) => {
    log(`add:${title}:${priority}:${column}`);
  };
</script>

<TaskColumn status={definition} {tasks} {onadd} />
