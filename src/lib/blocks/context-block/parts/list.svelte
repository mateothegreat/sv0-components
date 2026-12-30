<script lang="ts">
  import { cn } from "../../../utils";
  import { useContextBlock } from "../context";
  import Row from "./row.svelte";
  import type { WithOptionalClass } from "@sv0/components/utils/props";

  /** The filtered list of sources, one `ContextBlock.Row` each. Shows an empty message when nothing matches. */
  let { class: className }: WithOptionalClass = $props();

  const ctx = useContextBlock();
</script>

<ul data-slot="context-block-list" aria-label={ctx.labels.sourcesAria} class={cn("flex flex-col", className)}>
  {#each ctx.visible as item (item.id)}
    <Row {item} />
  {:else}
    <li class="px-3 py-6 text-center text-[0.8125rem] text-muted-foreground">{ctx.labels.noMatches}</li>
  {/each}
</ul>
