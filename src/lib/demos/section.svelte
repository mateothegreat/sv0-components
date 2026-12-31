<script lang="ts">
  import { Demo, type Variant } from "@sv0/components/demos";
  import {
    usePropsBuilder,
    type WithChildren,
    type WithOptionalClass
  } from "@sv0/components/utils/props";
  import type { Snippet } from "svelte";

  type Props = {
    title: string | Snippet;
    description?: string;
    variants?: Variant[];
  } & WithChildren &
    WithOptionalClass;

  const { ...rest }: Props = $props();
  const built = $derived(
    usePropsBuilder(rest).withClassMerge(
      "rounded-2xl border border-border bg-card p-4 shadow-sm"
    )
  );
</script>

<div class={built.class}>
  <div class="mb-1 flex items-center justify-between">
    <div class="flex-1">
      {#if typeof built.title === "function"}
        {@render built.title?.()}
      {:else}
        <h4>
          {built.title}
        </h4>
      {/if}
    </div>
    {#if built.variants}
      <Demo.Variants variants={built.variants} />
    {/if}
  </div>
  {#if built.description}
    <p class="mb-3 max-w-150 text-sm text-muted-foreground">{built.description}</p>
  {/if}
  <div class="rounded-xl border border-border bg-background/60 p-4">
    {@render built.children?.()}
  </div>
</div>
