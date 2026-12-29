<script lang="ts">
  import { Button } from "@sv0/components/interactives/buttons/button";
  import { useSidebar } from "@sv0/components/layout/sidebar/context.svelte";
  import { type WithOptionalClass } from "@sv0/components/utils/props";
  import { cn } from "@sv0/components/utils/shadcn";
  import type { ComponentProps } from "svelte";
  import PanelLeftIcon from "../../icons/lucide/panel-left.svelte";
  let {
    ref = $bindable(null),
    class: className,
    onclick,
    ...restProps
  }: Omit<ComponentProps<typeof Button>, "onclick" | "children"> &
    WithOptionalClass & {
      ref?: HTMLElement | null;
      onclick?: (e: MouseEvent) => void;
    } = $props();

  const sidebar = useSidebar();
</script>

<Button
  data-sidebar="trigger"
  data-slot="sidebar-trigger"
  intent="ghost"
  size="icon"
  class={cn("bg-sidebar-button size-7", className)}
  type="button"
  onclick={(e) => {
    onclick?.(e);
    sidebar.toggle();
  }}
  {...restProps}>
  <PanelLeftIcon />
  <span class="sr-only">Toggle Sidebar</span>
</Button>
