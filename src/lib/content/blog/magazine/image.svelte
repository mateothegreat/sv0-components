<script lang="ts">
  import { cn } from "../../../utils";
  import type { WithOptionalClass } from "@sv0/components/utils/props";

  /**
   * Featured picture in a rounded frame with a dotted backdrop. An optional caption sits in a pill
   * across the middle.
   */
  let {
    src,
    alt = "",
    caption,
    class: className
  }: WithOptionalClass & {
    /** Image URL. When omitted only the dotted frame shows. */
    src?: string;
    /** Alt text. Empty for decorative images. @default "" */
    alt?: string;
    /** Caption pill, e.g. "fig. 01 — cold starts". */
    caption?: string;
  } = $props();
</script>

<figure data-slot="blog-magazine-image" class={cn("relative aspect-[4/3] overflow-hidden rounded-2xl border border-border bg-[radial-gradient(var(--border)_1px,transparent_1px)] [background-size:12px_12px]", className)}>
  {#if src}
    <img {src} {alt} class="size-full object-cover" />
  {/if}
  {#if caption}
    <figcaption class="absolute inset-0 grid place-items-center p-6">
      <span class="rounded-xl border border-border bg-background px-4 py-2 font-mono text-xs text-muted-foreground">{caption}</span>
    </figcaption>
  {/if}
</figure>
