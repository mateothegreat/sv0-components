<script lang="ts">
  import { cn } from "../../../utils";
  import { useContextBlock } from "../context";
  import Icon from "./icon.svelte";
  import type { WithOptionalClass } from "@sv0/components/utils/props";

  /** Picked count and tokens, with Clear and Attach. Attach is disabled when nothing is picked or the window is over. */
  let { class: className }: WithOptionalClass = $props();

  const ctx = useContextBlock();
  const count = $derived(ctx.selected.length);
  const blocked = $derived(count === 0 || ctx.over);
</script>

<div data-slot="context-block-footer" class={cn("flex flex-wrap items-center justify-between gap-x-3 gap-y-2 px-3 pt-2.5 pb-1", className)}>
  <p class="text-[0.8125rem] text-muted-foreground">
    <span class="tabular-nums">{count}</span> selected · <span dir="ltr" class="font-mono text-xs tabular-nums">{ctx.format(ctx.picked)}</span> tokens
  </p>
  <div class="flex items-center gap-2">
    <button
      type="button"
      disabled={count === 0}
      onclick={() => ctx.clear()}
      class="h-8 rounded-full px-3 text-xs text-muted-foreground transition-colors hover:text-foreground disabled:opacity-40">{ctx.labels.clear}</button>
    <button
      type="button"
      disabled={blocked}
      onclick={() => ctx.attach()}
      class="inline-flex h-8 items-center gap-1.5 rounded-full bg-foreground px-3.5 text-xs font-medium text-background transition-opacity disabled:opacity-40">
      <Icon name="paperclip" class="size-3.5" />
      {ctx.labels.attach} {count}
    </button>
  </div>
</div>
