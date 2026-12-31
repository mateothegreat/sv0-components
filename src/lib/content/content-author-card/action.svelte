<script lang="ts">
  import { cn } from "../../utils";
  import type { WithOptionalClass } from "@sv0/components/utils/props";

  /**
   * Follow toggle. `following` is bindable and flips on click. The label and `aria-pressed` follow it.
   */
  let {
    following = $bindable(false),
    followLabel = "Follow",
    followingLabel = "Following",
    onToggle,
    class: className
  }: WithOptionalClass & {
    /** Whether the reader already follows the author (bindable). @default false */
    following?: boolean;
    /** Text when not following. @default "Follow" */
    followLabel?: string;
    /** Text when following. @default "Following" */
    followingLabel?: string;
    /** Called with the new state after each click. */
    onToggle?: (following: boolean) => void;
  } = $props();

  const toggle = () => {
    following = !following;
    onToggle?.(following);
  };
</script>

<button
  type="button"
  data-slot="content-author-action"
  aria-pressed={following}
  onclick={toggle}
  class={cn(
    "h-9 shrink-0 rounded-md border px-4 text-sm font-medium transition-colors",
    following ? "border-foreground/30 bg-foreground/10 text-foreground" : "border-border bg-transparent text-muted-foreground hover:text-foreground",
    className
  )}>
  {following ? followingLabel : followLabel}
</button>
