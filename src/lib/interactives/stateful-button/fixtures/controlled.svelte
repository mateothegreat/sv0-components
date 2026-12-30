<script lang="ts">
  import { StatefulButton } from "../index";

  let { loading, onclick }: { loading: boolean; onclick?: () => void } = $props();
</script>

<StatefulButton {loading} {onclick}>Deploy</StatefulButton>
