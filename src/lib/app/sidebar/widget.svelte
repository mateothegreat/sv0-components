<script lang="ts">
  import type { WithChildren, WithOptionalClass } from "@sv0/components/utils/props";
  import type { HTMLAttributes } from "svelte/elements";
  import { cn } from "../../utils";
  import { useAppSidebar } from "./context";

  /** Card-like block inside the content, such as a usage meter. Hidden while collapsed. */
  let {
    children,
    class: className,
    ...restProps
  }: WithChildren & WithOptionalClass & HTMLAttributes<HTMLDivElement> = $props();

  const sidebar = useAppSidebar();
</script>

{#if !sidebar?.collapsed}
  <div
    data-slot="app-sidebar-widget"
    class={cn("border-border bg-muted/40 mt-auto rounded-lg border p-3 text-sm", className)}
    {...restProps}>
    {@render children?.()}
  </div>
{/if}
