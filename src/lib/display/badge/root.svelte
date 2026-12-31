<script lang="ts">
  import type { HTMLAnchorAttributes } from "svelte/elements";
  import { styleSet } from "./styleset";
  import type { BadgeSize, BadgeVariant } from "./types";

  /** Adds a `ref` that is set to the rendered element. */
  type WithElementRef<T> = T & { ref?: HTMLElement | null };

  let {
    ref = $bindable(null),
    href,
    class: className,
    variant = "default",
    size = "default",
    children,
    ...restProps
  }: WithElementRef<HTMLAnchorAttributes> & {
    variant?: BadgeVariant;
    size?: BadgeSize;
  } = $props();
</script>

<svelte:element
  this={href ? "a" : "span"}
  bind:this={ref}
  data-slot="badge"
  {href}
  class={styleSet({ variant, size }, className)}
  {...restProps}>
  {@render children?.()}
</svelte:element>
