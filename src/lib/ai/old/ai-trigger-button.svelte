<script lang="ts">
  import { cn, type WithElementRef } from "#lib/utils/index.js";
  import Icon from "@iconify/svelte";
  import type { HTMLButtonAttributes } from "svelte/elements";

  type TriggerSize = "xs" | "sm" | "default";

  interface Props extends WithElementRef<HTMLButtonAttributes, HTMLButtonElement> {
    label?: string;
    active?: boolean;
    loading?: boolean;
    ariaLabel?: string;
    size?: TriggerSize;
  }

  let { ref = $bindable(null), active = false, label, loading = false, ariaLabel = "Ask AI", size = "default", type = "button", disabled = false, class: className, ...restProps }: Props = $props();

  const iconSizeClasses: Record<TriggerSize, string> = {
    xs: "size-6 rounded-md [&_svg]:size-3.5",
    sm: "size-7 rounded-lg [&_svg]:size-3.5",
    default: "size-8 rounded-lg [&_svg]:size-4"
  };

  const labeledSizeClasses: Record<TriggerSize, string> = {
    xs: "h-6 gap-1 rounded-md px-2 text-[11px] font-medium [&_svg]:size-3.5",
    sm: "h-7 gap-1.5 rounded-lg px-2.5 text-xs font-medium [&_svg]:size-3.5",
    default: "h-8 gap-1.5 rounded-lg px-3 text-xs font-medium [&_svg]:size-4"
  };
</script>

<button
  bind:this={ref}
  {type}
  {disabled}
  aria-label={ariaLabel}
  title={restProps.title ?? ariaLabel}
  data-slot="ai-trigger-button"
  data-active={active ? "true" : undefined}
  class={cn(
    "inline-flex shrink-0 cursor-pointer items-center justify-center border border-hairline bg-surface text-sm whitespace-nowrap text-peach-deep transition-colors outline-none select-none hover:border-peach-primary hover:bg-peach-mist/60 hover:text-peach-deep focus-visible:border-ring disabled:pointer-events-none disabled:opacity-50 data-[active=true]:border-peach-primary data-[active=true]:bg-peach-mist",
    label ? labeledSizeClasses[size] : iconSizeClasses[size],
    className
  )}
  {...restProps}>
  {#if label}
    <span>{label}</span>
  {/if}
  {#if loading}
    <Icon icon="lucide:loader-circle" class="animate-spin" aria-hidden="true" />
  {:else}
    <Icon icon="lucide:sparkles" aria-hidden="true" />
  {/if}
</button>
