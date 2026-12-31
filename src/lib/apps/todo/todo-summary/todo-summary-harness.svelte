<script lang="ts">
  import { TodoSummary } from "./index";

  let {
    title,
    completed = 0,
    total = 0,
    percent = 0
  }: {
    title?: string;
    completed?: number;
    total?: number;
    percent?: number;
  } = $props();
</script>

<TodoSummary {title} {completed} {total} {percent} />
