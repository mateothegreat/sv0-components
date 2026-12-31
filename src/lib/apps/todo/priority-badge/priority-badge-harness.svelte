<script lang="ts">
  import { PriorityBadge } from "./index";
  import type { Priority } from "@sv0/components/utils/todo";

  let { priority, text }: { priority?: Priority; text?: string } = $props();
</script>

{#if text}
  <PriorityBadge {priority}>{text}</PriorityBadge>
{:else}
  <PriorityBadge {priority} />
{/if}
