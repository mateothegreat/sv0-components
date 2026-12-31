<script lang="ts">
  import { cn } from "@sv0/components/utils/shadcn";
  import { PRIORITY_LABELS, type Priority } from "@sv0/components/utils/todo";
  import type { Snippet } from "svelte";
  import type { HTMLAttributes } from "svelte/elements";
  import { styleSet } from "./styleset";

  /**
   * Coloured pill showing a task priority. Renders the label unless children are
   * given.
   *
   * @property priority - Which priority to show. Defaults to `medium`.
   * @property class - Extra classes merged after the priority styles.
   */
  let {
    priority = "medium",
    class: className,
    children,
    ...restProps
  }: HTMLAttributes<HTMLSpanElement> & {
    priority?: Priority;
    children?: Snippet;
  } = $props();
</script>

<span
  data-slot="priority-badge"
  data-priority={priority}
  class={cn(styleSet({ priority }), className)}
  {...restProps}>
  {#if children}
    {@render children()}
  {:else}
    {PRIORITY_LABELS[priority]}
  {/if}
</span>
