<script lang="ts">
  import { Timeline } from "../index";
</script>

<Timeline.Root>
  <Timeline.Items>
    <Timeline.Item title="Order placed" detail="Customer checked out." time="Mar 18, 8:24 AM" state="complete" />
    <Timeline.Item title="Packing in progress" detail="Warehouse team is assembling the bundle." time="Today, 10:18 AM" state="current" />
    <Timeline.Item title="Review request scheduled" time="After delivery" state="upcoming" showLine={false} />
  </Timeline.Items>
</Timeline.Root>
