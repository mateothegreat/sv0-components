<script lang="ts">
  import { ContentSection } from "../index";
  import type { ContentSectionOrientation, ContentSectionVariant } from "../types";

  let {
    variant = "split",
    orientation = "horizontal",
    count = 2
  }: { variant?: ContentSectionVariant; orientation?: ContentSectionOrientation; count?: number } = $props();
</script>

<ContentSection.Root {variant} {orientation} {count}>
  <ContentSection.Title>One place for the numbers</ContentSection.Title>
  <ContentSection.Media><img src="/dashboard.png" alt="The dashboard" /></ContentSection.Media>
  <ContentSection.Body><p>Every figure links back to its rows.</p></ContentSection.Body>
</ContentSection.Root>
