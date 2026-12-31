<script lang="ts">
  import { PrioritySelect } from "./index";
  import type { Priority } from "@sv0/components/utils/todo";

  let { value = $bindable("medium") }: { value?: Priority } = $props();

  /**
   * Record the picked value on the document so tests can read it.
   *
   * @param priority - Priority chosen in the menu.
   */
  const record = (priority: Priority) => {
    document.body.dataset.picked = priority;
  };
</script>

<PrioritySelect bind:value onchange={record} />
