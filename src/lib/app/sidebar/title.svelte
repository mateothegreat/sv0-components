<script lang="ts">
  import type { WithChildren, WithOptionalClass } from "@sv0/components/utils/props";
  import type { HTMLAttributes } from "svelte/elements";
  import PanelLeftIcon from "../../icons/lucide/panel-left.svelte";
  import { cn } from "../../utils";
  import { useAppSidebar } from "./context";

  /**
   * Header of the sidebar: brand or app name, with an optional collapse toggle.
   *
   * @prop collapsible - Shows the toggle button. Only works when the root is collapsible.
   */
  let {
    collapsible = false,
    children,
    class: className,
    ...restProps
  }: { collapsible?: boolean } & WithChildren & WithOptionalClass & HTMLAttributes<HTMLDivElement> =
    $props();

  const sidebar = useAppSidebar();
  const showToggle = $derived(collapsible && (sidebar?.collapsible ?? false));
</script>

<div
  data-slot="app-sidebar-title"
  class={cn("flex items-center gap-2 px-3 pb-2 font-semibold", className)}
  {...restProps}>
  <div class="flex min-w-0 flex-1 items-center gap-2 overflow-hidden">
    {@render children?.()}
  </div>
  {#if showToggle}
    <button
      type="button"
      data-slot="app-sidebar-toggle"
      aria-label={sidebar?.collapsed ? "Expand sidebar" : "Collapse sidebar"}
      aria-expanded={!sidebar?.collapsed}
      onclick={() => sidebar?.toggle()}
      class="text-muted-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground flex size-7 shrink-0 items-center justify-center rounded-md transition-colors">
      <PanelLeftIcon class="size-4" />
    </button>
  {/if}
</div>
