<script lang="ts">
  import { StatefulButton } from "../index";

  let { handler }: { handler: () => Promise<void> } = $props();
</script>

<StatefulButton onclick={handler}>Save changes</StatefulButton>
