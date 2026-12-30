import Message from "./message.svelte";
import Reply from "./reply.svelte";
import Root from "./root.svelte";

export { initialsOf } from "./types";
export type { CommentProps } from "./types";

/**
 * A comment thread. `CommentThreadMessage` is a top-level comment; `CommentThreadReply` sits under one.
 */
export const CommentThread = {
  Root,
  Message,
  Reply
};
