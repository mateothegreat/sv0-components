<script lang="ts">
  import { Badge } from "./index";
  import type { BadgeSize, BadgeVariant } from "./index";

  let { variant, size, href, text = "New" }: { variant?: BadgeVariant; size?: BadgeSize; href?: string; text?: string } = $props();
</script>

<Badge {variant} {size} {href}>{text}</Badge>
