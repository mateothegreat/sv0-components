<script lang="ts">
  import { TodoBoard } from "./index";
  import type { Task } from "@sv0/components/utils/todo";

  let tasks = $state<Task[]>([
    {
      id: "1",
      title: "Write unit tests",
      priority: "medium",
      status: "todo",
      completed: false
    },
    {
      id: "2",
      title: "Design mockups",
      priority: "high",
      status: "todo",
      completed: false
    },
    {
      id: "3",
      title: "Update deps",
      priority: "low",
      status: "todo",
      completed: true
    },
    {
      id: "4",
      title: "Ship release",
      priority: "high",
      status: "done",
      completed: false
    }
  ]);

  /**
   * Record the number of tasks after each change so tests can see the board
   * reported it.
   *
   * @param next - Task list after the change.
   */
  const onchange = (next: Task[]) => {
    document.body.dataset.log = `${document.body.dataset.log ?? ""} change:${next.length}`;
  };
</script>

<TodoBoard bind:tasks {onchange} />
