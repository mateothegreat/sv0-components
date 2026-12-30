<script lang="ts">
  import type { WithChildren, WithOptionalClass } from "@sv0/components/utils/props";
  import { cn } from "../../utils";

  /** List wrapper for a thread of messages. Each message is a `CommentThreadMessage`. */
  let { children, class: className }: WithChildren & WithOptionalClass = $props();
</script>

<section data-slot="comment-thread" class={cn("w-full divide-y divide-zinc-200", className)} aria-label="Comments">
  {@render children?.()}
</section>
