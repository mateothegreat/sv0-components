<script lang="ts">
  /** Author name and time on the first line of a comment. */
  let { author, time, size = "md" }: { author: string; time?: string; size?: "md" | "sm" } = $props();
</script>

<div class="flex min-w-0 items-baseline gap-2">
  <span class="font-semibold text-foreground {size === 'md' ? 'text-base' : 'text-sm'}">{author}</span>
  {#if time}<span class="text-sm text-muted-foreground">{time}</span>{/if}
</div>
