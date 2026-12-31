<script lang="ts">
  import type { Variant } from "@sv0/components/demos";
  import { Badge } from "@sv0/components/display/badge";

  const {
    variants
  }: {
    variants: Variant[];
  } = $props();
</script>

<div class="space-x-1.5">
  {#each variants as variant}
    <Badge size="sm" variant="outline" class="font-medium text-sky-500">
      <span class="text-muted-foreground">{variant.name}:</span>
      {#if Array.isArray(variant.value)}
        {#each variant.value as value, index}
          <span class="text-sky-500">{value}</span>
          {#if index !== variant.value.length - 1}
            <span class="text-muted-foreground"> | </span>
          {/if}
        {/each}
      {:else}
        {variant.value}
      {/if}
    </Badge>
  {/each}
</div>
