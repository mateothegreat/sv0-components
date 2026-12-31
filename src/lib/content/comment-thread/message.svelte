<script lang="ts">
  import type { WithOptionalClass } from "@sv0/components/utils/props";
  import { cn } from "../../utils";
  import CommentActions from "./comment-actions.svelte";
  import CommentAvatar from "./comment-avatar.svelte";
  import CommentMeta from "./comment-meta.svelte";
  import type { CommentProps } from "./types";

  /**
   * A top-level comment. Replies go inside as children, under `CommentThreadReply`.
   * The avatar spans both rows; the name and time sit on the first line, and the body
   * starts directly under them.
   */
  let {
    author,
    initials,
    avatarColor,
    time,
    likes,
    liked,
    onLike,
    onReply,
    children,
    class: className
  }: CommentProps & WithOptionalClass = $props();
</script>

<article data-slot="comment-thread-message" class={cn("grid grid-cols-[auto_1fr] gap-x-3 py-4", className)}>
  <div class="row-span-2 row-start-1 col-start-1">
    <CommentAvatar {author} {initials} {avatarColor} size="md" />
  </div>
  <div class="col-start-2 row-start-1">
    <CommentMeta {author} {time} size="md" />
  </div>
  <div class="col-start-2 row-start-2 min-w-0">
    <div class="text-base leading-relaxed text-foreground">{@render children?.()}</div>
    <CommentActions {likes} {liked} {onLike} {onReply} />
  </div>
</article>
