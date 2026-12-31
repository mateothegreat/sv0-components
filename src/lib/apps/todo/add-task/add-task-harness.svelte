<script lang="ts">
  import { AddTask } from "./index";
  import type { Priority } from "@sv0/components/utils/todo";

  let { priority }: { priority?: Priority } = $props();

  /**
   * Append an event to the document log so tests can assert on it.
   *
   * @param entry - Text describing the event.
   */
  const log = (entry: string) => {
    document.body.dataset.log = `${document.body.dataset.log ?? ""} ${entry}`;
  };
</script>

<AddTask
  {priority}
  onsubmit={(title, picked) => log(`submit:${title}:${picked}`)}
  oncancel={() => log("cancel")} />
