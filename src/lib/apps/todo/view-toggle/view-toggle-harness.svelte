<script lang="ts">
  import { ViewToggle } from "./index";
  import type { TodoView } from "./types";

  let { value }: { value?: TodoView } = $props();

  /**
   * Record the chosen view on the document so tests can read it.
   *
   * @param view - View picked in the toggle.
   */
  const record = (view: TodoView) => {
    document.body.dataset.view = view;
  };
</script>

<ViewToggle {value} onchange={record} />
