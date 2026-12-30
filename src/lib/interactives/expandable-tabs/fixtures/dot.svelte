<script lang="ts">
  import type { WithOptionalClass } from "@sv0/components/utils/props";
  let { class: className }: WithOptionalClass = $props();
</script>

<svg class={className} viewBox="0 0 10 10" aria-hidden="true"><circle cx="5" cy="5" r="4" fill="currentColor" /></svg>
