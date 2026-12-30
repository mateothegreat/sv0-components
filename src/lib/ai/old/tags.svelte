<script lang="ts">
  import Icon from "@iconify/svelte";
    import { Badge, type BadgeSize, type BadgeVariant } from "#lib/display/badge/index.js";
  import { buildRecipeTagsHref, type Tag } from "#lib/tags.js";
  import { cn } from "#lib/utils/index.js";
  import type { HTMLAttributes } from "svelte/elements";

  interface Props extends Omit<HTMLAttributes<HTMLDivElement>, "onselect"> {
    tags?: readonly (Tag | string)[] | null;
    variant?: BadgeVariant;
    size?: BadgeSize;
    prefix?: string;
    max?: number;
    href?: ((tag: string) => string) | false;
    onselect?: (tag: string) => void;
    /** Shows a remove button on each pill instead of a link and reports the removed tag. */
    onremove?: (tag: string) => void;
    class?: string;
  }

  let {
    tags = [],
    variant = "draft",
    size = "xs",
    prefix = "",
    max,
    href = (tag: string) => buildRecipeTagsHref([tag]),
    onselect,
    onremove,
    class: className,
    ...restProps
  }: Props = $props();

  const cleanedTags = $derived.by(() => {
    const list = tags ?? [];
    const seen: Record<string, true> = {};
    const out: string[] = [];
    for (const raw of list) {
      const value = typeof raw === "string" ? raw.trim() : typeof raw?.name === "string" ? raw.name.trim() : "";
      if (!value) continue;
      const key = value.toLowerCase();
      if (seen[key]) continue;
      seen[key] = true;
      out.push(value);
    }
    return out;
  });

  const visibleTags = $derived(typeof max === "number" && max > 0 ? cleanedTags.slice(0, max) : cleanedTags);
  const overflowCount = $derived(Math.max(0, cleanedTags.length - visibleTags.length));
</script>

{#if visibleTags.length > 0}
  <div data-slot="tags" class={cn("flex flex-wrap items-center gap-1.5", className)} {...restProps}>
    {#each visibleTags as tag (tag)}
      {#if onremove}
        <Badge {variant} {size} data-tag-item class="gap-1 py-0.5 pr-1.5 pl-2.5">
          <span>{prefix}{tag}</span>
          <button
            type="button"
            aria-label="Remove tag {tag}"
            onclick={() => onremove(tag)}
            class="inline-flex size-4 cursor-pointer items-center justify-center rounded-full text-ink-muted transition-colors hover:bg-ink/10 hover:text-ink">
            <Icon icon="lucide:x" class="size-3" aria-hidden="true"  />
          </button>
        </Badge>
      {:else if onselect}
        <button
          type="button"
          onclick={(e) => {
            e.stopPropagation();
            onselect(tag);
          }}
          class="inline-flex cursor-pointer rounded-full focus-visible:outline-none">
          <Badge {variant} {size} data-tag-item>{prefix}{tag}</Badge>
        </button>
      {:else if href !== false}
        <Badge href={href(tag)} onclick={(e: MouseEvent) => e.stopPropagation()} {variant} {size} data-tag-item class="cursor-pointer transition-opacity hover:opacity-85">
          {prefix}{tag}
        </Badge>
      {:else}
        <Badge {variant} {size} data-tag-item>{prefix}{tag}</Badge>
      {/if}
    {/each}
    {#if overflowCount > 0}
      <Badge variant="count" {size} data-tags-overflow>+{overflowCount}</Badge>
    {/if}
  </div>
{/if}
