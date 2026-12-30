<script lang="ts">
  import type { WithOptionalClass } from "@sv0/components/utils/props";
  import { cn } from "../../utils";
  import type { Snippet } from "svelte";

  /**
   * One cell in a `ContentGrid.Root`: optional logo, a name, a description and an optional link.
   */
  let {
    title,
    description,
    logo,
    href,
    linkLabel = "Learn more",
    class: className
  }: {
    /** Item name, shown as the heading. */
    title: string;
    /** Short description under the name. */
    description?: string;
    /** Logo or icon snippet, shown above the name. */
    logo?: Snippet;
    /** Link target. The link is shown only when this is given. */
    href?: string;
    /** Link text. @default "Learn more" */
    linkLabel?: string;
  } & WithOptionalClass = $props();
</script>

<article data-slot="content-grid-item" class={cn("flex flex-col gap-3", className)}>
  {#if logo}
    <div class="flex size-8 items-center justify-center" data-slot="content-grid-logo">
      {@render logo()}
    </div>
  {/if}
  <h3 class="text-lg font-semibold text-zinc-900">{title}</h3>
  {#if description}
    <p class="text-sm leading-relaxed text-zinc-500">{description}</p>
  {/if}
  {#if href}
    <div class="mt-auto w-full max-w-[12rem] border-t border-dashed border-zinc-300 pt-4">
      <a
        {href}
        aria-label="{linkLabel} about {title}"
        class="inline-flex items-center gap-1 text-sm font-medium text-zinc-900 underline-offset-4 hover:underline">
        {linkLabel}
        <svg class="size-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 18 6-6-6-6" /></svg>
      </a>
    </div>
  {/if}
</article>
