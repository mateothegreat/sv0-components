<script lang="ts">
  import { cn } from "../../utils";
  import type { WithChildren, WithOptionalClass } from "@sv0/components/utils/props";

  /** Link to one of the author's channels. `icon` picks the glyph. */
  let {
    href,
    icon,
    children,
    class: className
  }: WithChildren & WithOptionalClass & {
    /** Link target, e.g. "/feed.xml" or "mailto:…". */
    href: string;
    /** Which glyph to show before the label. */
    icon: "rss" | "mail";
  } = $props();
</script>

<li>
  <a data-slot="content-author-link" {href} class={cn("inline-flex items-center gap-1.5 font-mono text-xs text-muted-foreground transition-colors hover:text-foreground", className)}>
    {#if icon === "rss"}
      <svg class="size-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 11a9 9 0 0 1 9 9M4 4a16 16 0 0 1 16 16" /><circle cx="5" cy="19" r="1" /></svg>
    {:else}
      <svg class="size-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="4" width="20" height="16" rx="2" /><path d="m22 7-10 6L2 7" /></svg>
    {/if}
    {@render children()}
  </a>
</li>
