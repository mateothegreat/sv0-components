<script lang="ts">
  import type { WithChildren, WithOptionalClass } from "@sv0/components/utils/props";
  import { cn } from "../../utils";
  import type { HTMLButtonAttributes } from "svelte/elements";

  /**
   * Call to action. A link when `href` is given, otherwise a button.
   * `default` is filled; `ghost` is text only.
   */
  let {
    variant = "default",
    href,
    children,
    class: className,
    ...rest
  }: {
    /** @default "default" */
    variant?: "default" | "ghost";
    /** Link target. The action renders as a link when this is given. */
    href?: string;
  } & WithChildren & WithOptionalClass & Omit<HTMLButtonAttributes, "class"> = $props();

  const base = "inline-flex h-11 items-center justify-center rounded-md px-6 text-sm font-medium transition-colors";
  const look = $derived(
    variant === "ghost" ? "text-zinc-900 hover:bg-zinc-100" : "bg-zinc-900 text-white hover:bg-zinc-800"
  );
</script>

{#if href}
  <a data-slot="hero-section-action" {href} class={cn(base, look, className)}>{@render children?.()}</a>
{:else}
  <button type="button" data-slot="hero-section-action" class={cn(base, look, className)} {...rest}>{@render children?.()}</button>
{/if}
