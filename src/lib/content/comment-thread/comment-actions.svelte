<script lang="ts">
  /** Like and Reply controls shared by messages and replies. */
  let {
    likes,
    liked = false,
    onLike,
    onReply
  }: { likes?: number; liked?: boolean; onLike?: () => void; onReply?: () => void } = $props();
</script>

<div class="mt-2 flex items-center gap-4 text-sm text-muted-foreground">
  {#if onLike || likes !== undefined}
    <button
      type="button"
      class="flex items-center gap-1.5 rounded-md px-1 py-0.5 transition-colors hover:text-foreground {liked ? 'text-destructive hover:text-destructive' : ''}"
      aria-pressed={liked}
      aria-label={liked ? "Unlike" : "Like"}
      disabled={!onLike}
      onclick={() => onLike?.()}>
      {#if liked}
        <svg class="size-4" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 21s-7.5-4.6-9.5-9.1C1.2 8.7 3.1 5 6.6 5c2 0 3.4 1.1 4.4 2.5C12 6.1 13.4 5 15.4 5c3.5 0 5.4 3.7 4.1 6.9C19.5 16.4 12 21 12 21z" /></svg>
      {:else}
        <svg class="size-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 14c1.5-1.5 3-3.2 3-5.5A5.5 5.5 0 0 0 12 6a5.5 5.5 0 0 0-10 2.5c0 2.3 1.5 4 3 5.5L12 21z" /></svg>
      {/if}
      {#if likes !== undefined}<span>{likes}</span>{/if}
    </button>
  {/if}
  {#if onReply}
    <button
      type="button"
      class="flex items-center gap-1.5 rounded-md px-1 py-0.5 transition-colors hover:text-foreground"
      onclick={() => onReply?.()}>
      <svg class="size-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m15 14 5-5-5-5" /><path d="M4 20v-7a4 4 0 0 1 4-4h12" /></svg>
      <span>Reply</span>
    </button>
  {/if}
</div>
