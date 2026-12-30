<script lang="ts">
  import { Button } from "@sv0/components/interactives/buttons/button";
  import { cn } from "../../utils";
  import type { WithOptionalClass, WithChildren } from "@sv0/components/utils/props";
  import type { Snippet } from "svelte";
  import type { HTMLButtonAttributes } from "svelte/elements";

  /**
   * Button that enters a loading state on click: disabled, with a spinner on the left and `loadingText`.
   *
   * `loading` is bindable. Bind it to a `$state()` value to read or drive the state from outside:
   * `<StatefulButton bind:loading>`. Setting `loading = true` yourself also disables the button.
   * `onclick` may return a promise; the button stays loading until it settles, even if it throws.
   */
  type StatefulButtonProps = {
    /** Loading state (bindable). Set by the button on click, or set it yourself. @default false */
    loading?: boolean;
    /** Text shown while loading. @default "Saving..." */
    loadingText?: string;
    /** Click handler. May be async. */
    onclick?: (event: MouseEvent) => void | Promise<void>;
  } & WithChildren & Omit<HTMLButtonAttributes, "onclick"> &
    WithOptionalClass;

  let {
    loading = $bindable(false),
    loadingText = "Saving...",
    onclick,
    children,
    class: className,
    disabled,
    ...others
  }: StatefulButtonProps = $props();

  // Internal flag for clicks, so the button works without a bound `loading`. The bound
  // prop is set too, so a parent `$state()` sees the same value.
  let busy = $state(false);
  const isLoading = $derived(loading || busy);

  const handle = async (event: MouseEvent) => {
    if (isLoading) return;
    busy = true;
    loading = true;
    try {
      await onclick?.(event);
    } finally {
      busy = false;
      loading = false;
    }
  };
</script>

<Button
  {...others}
  class={cn("min-w-32", className)}
  disabled={isLoading || disabled === true}
  aria-busy={isLoading}
  data-state={isLoading ? "loading" : "idle"}
  onclick={handle}>
  {#if isLoading}
    <svg
      class="size-4 shrink-0 animate-spin motion-reduce:animate-none"
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true">
      <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="3" />
      <path class="opacity-90" fill="currentColor" d="M4 12a8 8 0 0 1 8-8V2a10 10 0 0 0-10 10z" />
    </svg>
    <span>{loadingText}</span>
  {:else}
    {@render children?.()}
  {/if}
</Button>
