<script lang="ts">
  import { ActivityFeed } from "../index";

  let { title, withMarker = false, last = false, withActions = false }: { title?: string; withMarker?: boolean; last?: boolean; withActions?: boolean } = $props();
</script>

<ActivityFeed.Root {title}>
  {#snippet actions()}
    {#if withActions}<button type="button" data-testid="feed-action">Filter</button>{/if}
  {/snippet}
  <ActivityFeed.Item>
    <ActivityFeed.ItemHeader>
      <ActivityFeed.ItemTitle>Build passed</ActivityFeed.ItemTitle>
      <ActivityFeed.ItemTime datetime="2026-03-06T18:20:00">5 hrs ago</ActivityFeed.ItemTime>
    </ActivityFeed.ItemHeader>
    <ActivityFeed.ItemContent>Main is green.</ActivityFeed.ItemContent>
  </ActivityFeed.Item>
  <ActivityFeed.Item last={last}>
    {#snippet marker()}
      {#if withMarker}<span data-testid="custom-marker">!</span>{/if}
    {/snippet}
    <ActivityFeed.ItemHeader>
      <ActivityFeed.ItemTitle>Review requested</ActivityFeed.ItemTitle>
      <ActivityFeed.ItemTime>Yesterday</ActivityFeed.ItemTime>
    </ActivityFeed.ItemHeader>
    <ActivityFeed.ItemContent>Ann asked for a review.</ActivityFeed.ItemContent>
  </ActivityFeed.Item>
</ActivityFeed.Root>
