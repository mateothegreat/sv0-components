<script lang="ts">
  import { CommentThread } from "../index";

  let { liked = false, onLike, onReply }: { liked?: boolean; onLike?: () => void; onReply?: () => void } = $props();
</script>

<CommentThread.Root>
  <CommentThread.Message author="synccn" time="2h ago" avatarColor="#fee2e2" likes={2} {onLike} {onReply}>
    Should the empty state link to the import guide, or open the import dialog directly?
    <CommentThread.Reply author="You" time="1h ago" avatarColor="#d1fae5" likes={1} liked={liked} onLike={onLike} onReply={onReply}>
      Open the dialog. Fewer clicks, and the guide is linked from inside it anyway.
    </CommentThread.Reply>
  </CommentThread.Message>
  <CommentThread.Message author="synccn" time="40m ago" avatarColor="#fee2e2" likes={0}>
    Updated the copy on the button to “Import data”. Ready for another look.
  </CommentThread.Message>
</CommentThread.Root>
