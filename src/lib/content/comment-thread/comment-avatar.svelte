<script lang="ts">
  import { initialsOf, type CommentProps } from "./types";

  /** Circle avatar with initials. Sized per comment kind. */
  let {
    author,
    initials,
    avatarColor = "var(--muted)",
    size = "md"
  }: Pick<CommentProps, "author" | "initials" | "avatarColor"> & { size?: "md" | "sm" } = $props();

  const shown = $derived(initials ?? initialsOf(author));
</script>

<span
  class="grid shrink-0 place-items-center rounded-full font-semibold text-foreground/80 {size === 'md' ? 'size-10 text-sm' : 'size-8 text-xs'}"
  style:background-color={avatarColor}
  aria-hidden="true">{shown}</span>
