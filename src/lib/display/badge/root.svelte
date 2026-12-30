<script lang="ts" module>
  import { tv, type VariantProps } from "tailwind-variants";

  export const badgeVariants = tv({
    base: "gap-1 rounded-full border border-transparent font-medium transition-colors outline-none has-data-[icon=inline-end]:pr-1.5 has-data-[icon=inline-start]:pl-1.5 [&>svg]:size-3! group/badge inline-flex w-fit shrink-0 items-center justify-center overflow-hidden whitespace-nowrap focus-visible:border-ring aria-invalid:border-destructive [&>svg]:pointer-events-none",
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground [a]:hover:bg-primary/80",
        secondary:
          "bg-secondary text-secondary-foreground [a]:hover:bg-secondary/80",
        destructive:
          "bg-destructive/10 [a]:hover:bg-destructive/20 text-destructive dark:bg-destructive/20",
        outline:
          "border-border text-foreground [a]:hover:bg-muted [a]:hover:text-muted-foreground",
        ghost:
          "hover:bg-muted hover:text-muted-foreground dark:hover:bg-muted/50",
        link: "text-primary underline-offset-4 hover:underline",
        count:
          "font-mono-tabular border border-[#d9ccb8] bg-parchment text-ink-soft",
        "count-active":
          "font-mono-tabular border border-[#c9b9a3] bg-[#e9dfd0] text-ink",
        published:
          "border-success-border bg-success-bg text-success-text hover:bg-[#d7e9d9]",
        draft: "border-[#d9ccb8] bg-parchment text-ink-soft hover:bg-[#e9dfd0]",
        hidden: "border-hairline bg-linen text-ink-muted hover:bg-[#e3d9c8]",
        pending: "border-warning-border bg-warning-bg text-warning-text",
        flagged: "border-error-border bg-error-bg text-error-text",
        featured: "border-[#d9ccb8] bg-parchment text-ink-soft"
      },
      size: {
        default: "h-5 px-2 py-0.5 text-xs",
        xs: "h-auto px-2 py-0.5 text-[11px]",
        sm: "h-auto px-2.5 py-0.5 text-[11px] capitalize",
        pill: "h-auto px-3 py-1 text-xs"
      }
    },
    defaultVariants: {
      variant: "default",
      size: "default"
    }
  });

  export type BadgeVariant = VariantProps<typeof badgeVariants>["variant"];
  export type BadgeSize = VariantProps<typeof badgeVariants>["size"];
</script>

<script lang="ts">
  import { cn } from "#lib/utils/index.js";
  import type { HTMLAnchorAttributes } from "svelte/elements";

  /** Adds a `ref` that is set to the rendered element. */
  type WithElementRef<T> = T & { ref?: HTMLElement | null };

  let {
    ref = $bindable(null),
    href,
    class: className,
    variant = "default",
    size = "default",
    children,
    ...restProps
  }: WithElementRef<HTMLAnchorAttributes> & {
    variant?: BadgeVariant;
    size?: BadgeSize;
  } = $props();
</script>

<svelte:element
  this={href ? "a" : "span"}
  bind:this={ref}
  data-slot="badge"
  {href}
  class={cn(badgeVariants({ variant, size }), className)}
  {...restProps}>
  {@render children?.()}
</svelte:element>
