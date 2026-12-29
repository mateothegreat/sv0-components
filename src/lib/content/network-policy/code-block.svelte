<script lang="ts">
  import type { Snippet } from "svelte";
  import { Icon } from "@sv0/components/display/icons";
  import { cn } from "@sv0/components/utils/shadcn";

  /**
   * Bordered code panel with a copy button.
   *
   * @property codeToCopy - Plain text placed on the clipboard.
   * @property children - Highlighted code body.
   */
  let {
    codeToCopy,
    children,
    class: className,
    ...rest
  }: {
    codeToCopy?: string;
    children: Snippet;
    class?: string;
  } & Record<string, unknown> = $props();

  let copied = $state(false);

  async function handleCopy() {
    if (!codeToCopy) return;
    try {
      await navigator.clipboard.writeText(codeToCopy);
      copied = true;
      window.setTimeout(() => (copied = false), 1800);
    } catch {
      copied = false;
    }
  }
</script>

<div
  data-slot="network-policy-code-block"
  class={cn(
    "relative overflow-hidden rounded-lg border border-border bg-secondary p-6 pr-16 font-mono text-sm",
    className
  )}
  {...rest}>
  <button
    type="button"
    aria-label={copied ? "Copied code snippet" : "Copy code snippet"}
    onclick={handleCopy}
    class="absolute top-3 right-3 inline-flex size-9 items-center justify-center rounded-md border border-border bg-background/90 text-muted-foreground transition-colors hover:bg-background hover:text-foreground">
    {#if copied}
      <Icon icon="lucide:check" size={16} class="" />
    {:else}
      <Icon icon="lucide:copy" size={16} class="" />
    {/if}
  </button>
  {@render children()}
</div>
