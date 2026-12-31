<script lang="ts">
  import { Tag } from "@sv0/components/display/tag";
  import {
    usePropsBuilder,
    type WithChildren,
    type WithOptionalClass
  } from "@sv0/components/utils/props";

  type Props = {
    title: string;
    description?: string;
    title2?: () => void;
    labels?: {
      label: string;
      class?: string;
    }[];
  } & WithChildren &
    WithOptionalClass;

  const { ...rest }: Props = $props();

  const built = $derived(usePropsBuilder(rest).withClassMerge("w-full flex-1 "));
</script>

<div class={built.class}>
  <div class="w-fit">
    {#if built.labels}
      <div class="-mr-6 -mb-1 flex justify-end gap-2">
        {#each built.labels as label}
          <Tag variant="outline" class="
            rounded-md font-semibold tracking-wide
            {label.class}">
            {label.label}
          </Tag>
        {/each}
      </div>
    {/if}
    <h2 class="bg-gradient-to-r from-sky-400 via-fuchsia-500 to-amber-400 bg-clip-text text-3xl font-black tracking-tight text-transparent">
      {built.title}
    </h2>
  </div>
  {#if built.description}
    <p class="mt-1 max-w-2xl text-sm text-muted-foreground">{built.description}</p>
  {/if}
  <div class="
    mt-4 space-y-6 rounded-3xl border border-border bg-card/80 px-5 py-6 shadow-xl backdrop-blur
  ">
    {@render built.children?.()}
  </div>
</div>
