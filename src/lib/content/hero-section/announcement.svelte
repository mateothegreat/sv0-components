<script lang="ts">
  import type { WithChildren, WithOptionalClass } from "@sv0/components/utils/props";
  import { cn } from "../../utils";

  /**
   * Pill above the title. Shows a label (e.g. "New") and the message, and links when `href` is given.
   */
  let {
    label,
    href,
    children,
    class: className
  }: { label?: string; href?: string } & WithChildren & WithOptionalClass = $props();

  const pill = "inline-flex items-center gap-3 rounded-full border border-zinc-200 bg-zinc-50 py-1 pr-1 pl-1 text-sm text-zinc-600 transition-colors";
</script>

{#snippet inner()}
  {#if label}<span class="rounded-full bg-zinc-900 px-2.5 py-0.5 text-xs font-medium text-white">{label}</span>{/if}
  <span class="px-1">{@render children?.()}</span>
  {#if href}
    <span class="grid size-6 place-items-center rounded-full bg-zinc-200 text-zinc-700" aria-hidden="true">
      <svg class="size-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
    </span>
  {/if}
{/snippet}

{#if href}
  <a data-slot="hero-section-announcement" {href} class={cn(pill, "hover:border-zinc-300 hover:bg-zinc-100", className)}>{@render inner()}</a>
{:else}
  <span data-slot="hero-section-announcement" class={cn(pill, className)}>{@render inner()}</span>
{/if}
