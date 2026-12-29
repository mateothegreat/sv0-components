<script lang="ts">
  import { cn } from "@sv0/components/utils/shadcn";
  import { Drawer as DrawerPrimitive } from "vaul-svelte";

  export type Props = DrawerPrimitive.DescriptionProps;

  let {
    ref = $bindable(null),
    class: className,
    ...restProps
  }: Props = $props();
</script>

<DrawerPrimitive.Description
  bind:ref
  data-slot="drawer-description"
  class={cn("text-muted-foreground text-sm", className)}
  {...restProps} />
