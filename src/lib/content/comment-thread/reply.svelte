<script lang="ts">
  import type { WithOptionalClass } from "@sv0/components/utils/props";
  import { cn } from "../../utils";
  import CommentActions from "./comment-actions.svelte";
  import CommentAvatar from "./comment-avatar.svelte";
  import CommentMeta from "./comment-meta.svelte";
  import type { CommentProps } from "./types";

  /**
   * A reply under a message. Indented, with a connector line on its left and a smaller avatar.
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

<article
  data-slot="comment-thread-reply"
  class={cn("relative ml-[22px] grid grid-cols-[auto_1fr] gap-x-2.5 border-l border-border py-3 pl-[30px]", className)}>
  <div class="row-span-2 row-start-1 col-start-1">
    <CommentAvatar {author} {initials} {avatarColor} size="sm" />
  </div>
  <div class="col-start-2 row-start-1">
    <CommentMeta {author} {time} size="sm" />
  </div>
  <div class="col-start-2 row-start-2 min-w-0">
    <div class="text-sm leading-relaxed text-foreground/90">{@render children?.()}</div>
    <CommentActions {likes} {liked} {onLike} {onReply} />
  </div>
</article>
