<script lang="ts">
  import { Bento } from "../index";

  let { rowTwoSpan = 2, showThird = true }: { rowTwoSpan?: number; showThird?: boolean } = $props();
</script>

{#snippet dot()}<svg viewBox="0 0 10 10" aria-hidden="true"><circle cx="5" cy="5" r="4" fill="currentColor" /></svg>{/snippet}

<Bento.Root>
  <Bento.Row>
    <Bento.Box span={2} icon={dot} title="Fast by default" description="Server components and edge caching." />
    <Bento.Box span={1} icon={dot} title="Yours to theme" description="Change five variables." />
  </Bento.Row>
  <Bento.Row>
    <Bento.Box span={1} icon={dot} title="Accessible" description="Keyboard and focus handled." />
    <Bento.Box span={rowTwoSpan} icon={dot} title="Composable" description="Stack, reorder, remove." />
    {#if showThird}
      <Bento.Box title="Third" description="Extra box in the row." />
    {/if}
  </Bento.Row>
</Bento.Root>
