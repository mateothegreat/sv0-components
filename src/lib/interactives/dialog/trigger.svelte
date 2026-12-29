<script lang="ts">
  import type { Snippet } from "svelte";
  import type { HTMLAttributes } from "svelte/elements";

  let {
    children,
    ...restProps
  }: HTMLAttributes<HTMLDivElement> & {
    children: Snippet;
    disabled?: boolean;
  } = $props();
</script>

<div data-slot="dialog-trigger" {...restProps}>
  {@render children?.()}
</div>
