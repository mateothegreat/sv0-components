<script lang="ts">
  import { StatefulButton } from "../index";

  let {
    handler,
    loading: initial = false,
    label = "Save changes",
    loadingText
  }: {
    handler?: (e: MouseEvent) => void | Promise<void>;
    loading?: boolean;
    label?: string;
    loadingText?: string;
  } = $props();

  // Bound from outside so tests can read the state the button writes back.
  // svelte-ignore state_referenced_locally
  let loading = $state(initial);
</script>

<StatefulButton bind:loading {loadingText} onclick={handler}>{label}</StatefulButton>
<output data-testid="state">{loading ? "loading" : "idle"}</output>
