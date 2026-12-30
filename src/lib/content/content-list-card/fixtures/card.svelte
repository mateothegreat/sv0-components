<script lang="ts">
  import { ContentListCard } from "../index";

  let { items = ["First", "Second", "Third"] }: { items?: string[] } = $props();
</script>

<ContentListCard.Root>
  <ContentListCard.Title>Key takeaways</ContentListCard.Title>
  <ContentListCard.List>
    {#each items as item, i (i)}
      <ContentListCard.Item index={i + 1}>{item}</ContentListCard.Item>
    {/each}
  </ContentListCard.List>
</ContentListCard.Root>
