<script lang="ts">
  import type { Snippet } from "svelte";
  import { ContentGrid } from "../index";

  let { columns, withLogo = true, withLink = true }: { columns?: 2 | 3 | 4; withLogo?: boolean; withLink?: boolean } = $props();
</script>

{#snippet dot()}
  <svg viewBox="0 0 10 10" class="size-6" aria-hidden="true"><circle cx="5" cy="5" r="4" fill="currentColor" /></svg>
{/snippet}

<ContentGrid.Root {columns}>
  <ContentGrid.Item title="Stripe" description="Sync customers and invoices into each account." logo={withLogo ? dot : undefined} href={withLink ? "/integrations/stripe" : undefined} />
  <ContentGrid.Item title="Figma" description="Attach live frames to tasks." logo={withLogo ? dot : undefined} href={withLink ? "/integrations/figma" : undefined} linkLabel="Open guide" />
</ContentGrid.Root>
