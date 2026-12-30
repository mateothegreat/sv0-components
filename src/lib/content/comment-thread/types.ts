import type { WithChildren } from "@sv0/components/utils/props";

/** Shared props for a comment. A message is a top-level comment; a reply sits under one. */
export type CommentProps = {
  /** Author's display name. */
  author: string;
  /** Initials shown in the avatar. Defaults to the first letters of `author`. */
  initials?: string;
  /** Avatar background, e.g. `#fee2e2`. @default "#f4f4f5" */
  avatarColor?: string;
  /** Text shown after the name, e.g. "2h ago". */
  time?: string;
  /** Like count. Shown when given. */
  likes?: number;
  /** Whether the current person liked it. Filled heart when true. */
  liked?: boolean;
  /** Called when the like button is pressed. */
  onLike?: () => void;
  /** Called when Reply is pressed. The Reply action is shown only when this is given. */
  onReply?: () => void;
  /** Comment body. */
} & WithChildren;

/** Initials from a name: "Ada Lovelace" becomes "AL", "synccn" becomes "S". */
export const initialsOf = (name: string): string => {
  const parts = name.trim().split(" ").filter((p) => p.length > 0);
  return parts
    .slice(0, 2)
    .map((p) => p.charAt(0).toUpperCase())
    .join("");
};
