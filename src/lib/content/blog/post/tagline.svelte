<script lang="ts">
  import Calendar1 from "../../../icons/lucide/calendar1.svelte";
import Eye from "../../../icons/lucide/eye.svelte";
  import type { TagLineProps } from "@sv0/components/content/blog/post/types";
  import { formatDate } from "@sv0/components/utils/dates";
  import { cn } from "@sv0/components/utils/shadcn";

  let { date: publishDate, time: readingTime, children, class: className }: TagLineProps = $props();

  const dateString = $derived(String(publishDate));
</script>

<div class={cn("text-muted-foreground flex items-center gap-2.5 text-sm", className)}>
  {#if children}
    {@render children()}
  {:else}
    <div class="flex items-center gap-1">
      <Calendar1 class="size-4" />
      <time datetime={dateString}>
        {formatDate(dateString)}
      </time>
    </div>
    <div class="flex items-center gap-1">
      <Eye class="size-4" />
      {readingTime}
    </div>
  {/if}
</div>
