<script lang="ts">
  import { ContentCard } from "../index";

  let { width = "100%" }: { width?: string } = $props();
</script>

{#snippet dot()}<svg viewBox="0 0 10 10" width="16" height="16" aria-hidden="true"><circle cx="5" cy="5" r="4" fill="currentColor" /></svg>{/snippet}

<div style:width={width}>
  <ContentCard.Root>
    <ContentCard.Header eyebrow="The one-request rule" icon={dot} />
    <ContentCard.Title>A screen needs one request</ContentCard.Title>
    <ContentCard.Body>Everything else is an enhancement.</ContentCard.Body>
  </ContentCard.Root>
</div>
