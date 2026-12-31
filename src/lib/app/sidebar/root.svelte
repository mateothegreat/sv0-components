<script lang="ts">
  import type { WithChildren, WithOptionalClass } from "@sv0/components/utils/props";
  import type { HTMLAttributes } from "svelte/elements";
  import { cn } from "../../utils";
  import { provideAppSidebar } from "./context";

  /**
   * Vertical app sidebar frame. Holds the collapsed state and shares it with every part.
   * When `collapsible` is true the sidebar can shrink to an icon rail; labels (`span`s) and
   * widgets hide while collapsed.
   *
   * @prop collapsible - Lets the sidebar collapse. Defaults to `true`.
   * @prop collapsed - Bindable collapsed state. Defaults to `false`.
   * @prop class - Extra classes on the sidebar.
   */
  let {
    collapsible = true,
    collapsed = $bindable(false),
    children,
    class: className,
    ...restProps
  }: { collapsible?: boolean; collapsed?: boolean } & WithChildren &
    WithOptionalClass &
    HTMLAttributes<HTMLElement> = $props();

  const isCollapsed = $derived(collapsible && collapsed);

  provideAppSidebar({
    get collapsible() {
      return collapsible;
    },
    get collapsed() {
      return isCollapsed;
    },
    toggle() {
      if (collapsible) collapsed = !collapsed;
    }
  });
</script>

<aside
  data-slot="app-sidebar"
  data-collapsed={isCollapsed}
  class={cn(
    "border-border bg-sidebar text-sidebar-foreground flex h-full min-h-0 w-64 flex-col gap-2 border-r py-3 transition-[width] duration-300",
    "data-[collapsed=true]:w-14 data-[collapsed=true]:[&_span]:hidden",
    className
  )}
  {...restProps}>
  {@render children?.()}
</aside>
