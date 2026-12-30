<script lang="ts">
  import { cn } from "../../utils";
  import type { WithChildren, WithOptionalClass } from "@sv0/components/utils/props";

  /**
   * Presents the arena in a modal. Closes on Escape or a click on the backdrop.
   * `open` is bindable.
   */
  let {
    open = $bindable(false),
    children,
    class: className
  }: WithChildren & WithOptionalClass & {
    /** Whether the modal is showing (bindable). */
    open?: boolean;
  } = $props();

  const onkey = (event: KeyboardEvent) => {
    if (event.key === "Escape") open = false;
  };
</script>

<svelte:window onkeydown={onkey} />

{#if open}
  <div data-slot="arena-modal" class="fixed inset-0 z-50 grid place-items-center bg-black/70 p-4">
    <button type="button" aria-label="Close arena" class="absolute inset-0 cursor-default" onclick={() => (open = false)} tabindex="-1"></button>
    <div role="dialog" aria-modal="true" aria-label="AI arena" class={cn("relative max-h-[90vh] w-full max-w-5xl overflow-y-auto", className)}>
      {@render children()}
    </div>
  </div>
{/if}
