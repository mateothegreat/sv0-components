<script lang="ts">
  import type { Snippet } from "svelte";
  import type { WithChildren, WithOptionalClass } from "@sv0/components/utils/props";
  import type { HTMLAttributes } from "svelte/elements";
  import { cn } from "../../utils";
  import { useAppSidebar } from "./context";

  /**
   * Scrolling section below the main navigation, such as a list of recent items. Hidden while the
   * sidebar is collapsed.
   *
   * @prop title - Optional heading snippet, such as "Recent".
   */
  let {
    title,
    children,
    class: className,
    ...restProps
  }: { title?: Snippet } & WithChildren & WithOptionalClass & HTMLAttributes<HTMLDivElement> =
    $props();

  const sidebar = useAppSidebar();
</script>

{#if !sidebar?.collapsed}
  <div
    data-slot="app-sidebar-content"
    class={cn("flex min-h-0 flex-1 flex-col gap-1 overflow-y-auto px-2", className)}
    {...restProps}>
    {#if title}
      <h3 data-slot="app-sidebar-content-title" class="text-muted-foreground px-2 pt-2 text-xs font-medium tracking-wide">
        {@render title()}
      </h3>
    {/if}
    {@render children?.()}
  </div>
{/if}
