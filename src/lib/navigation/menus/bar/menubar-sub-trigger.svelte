<script lang="ts">
  import ChevronRightIcon from "../../../icons/lucide/chevron-right.svelte";
  import { cn, type WithoutChild } from "@sv0/components/utils/shadcn";
  import { Menubar as MenubarPrimitive } from "bits-ui";

  let {
    ref = $bindable(null),
    class: className,
    inset = undefined,
    children,
    ...restProps
  }: WithoutChild<MenubarPrimitive.SubTriggerProps> & {
    inset?: boolean;
  } = $props();
</script>

<MenubarPrimitive.SubTrigger
  bind:ref
  data-slot="menubar-sub-trigger"
  data-inset={inset}
  class={cn(
    `
      focus:bg-accent focus:text-accent-foreground
      data-[state=open]:bg-accent data-[state=open]:text-accent-foreground
      flex cursor-default items-center rounded-sm p-1.25 text-sm outline-none
      select-none
      data-inset:pl-8
    `,
    className
  )}
  {...restProps}>
  {@render children?.()}
  <ChevronRightIcon class="ml-auto size-4" />
</MenubarPrimitive.SubTrigger>
