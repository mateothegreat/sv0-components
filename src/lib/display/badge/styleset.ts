import { createStyleSet } from "@sv0/stylesets";

/**
 * Badge styles. `variant` sets the colour treatment and `size` the height and text size. Every
 * variant has a default, so an unset prop falls back to `default`.
 */
export const styleSet = createStyleSet({
  base: [
    // Layout
    "group/badge inline-flex w-fit shrink-0 items-center justify-center gap-1 overflow-hidden whitespace-nowrap",
    // Shape and typography
    "rounded-full border border-transparent font-medium outline-none",
    // Transitions
    "transition-colors",
    // Focus and invalid states
    "focus-visible:border-ring aria-invalid:border-destructive",
    // Icons
    "[&>svg]:pointer-events-none [&>svg]:size-3! has-data-[icon=inline-end]:pr-1.5 has-data-[icon=inline-start]:pl-1.5"
  ],
  variants: {
    variant: {
      default: ["bg-primary text-primary-foreground", "[a]:hover:bg-primary/80"],
      secondary: ["bg-secondary text-secondary-foreground", "[a]:hover:bg-secondary/80"],
      destructive: ["bg-destructive/10 text-destructive dark:bg-destructive/20", "[a]:hover:bg-destructive/20"],
      outline: ["border-border text-foreground", "[a]:hover:bg-muted [a]:hover:text-muted-foreground"],
      ghost: ["hover:bg-muted hover:text-muted-foreground dark:hover:bg-muted/50"],
      link: ["text-primary underline-offset-4 hover:underline"],
      count: ["font-mono-tabular border border-[#d9ccb8] bg-parchment text-ink-soft"],
      "count-active": ["font-mono-tabular border border-[#c9b9a3] bg-[#e9dfd0] text-ink"],
      published: ["border-success-border bg-success-bg text-success-text hover:bg-[#d7e9d9]"],
      draft: ["border-[#d9ccb8] bg-parchment text-ink-soft hover:bg-[#e9dfd0]"],
      hidden: ["border-hairline bg-linen text-ink-muted hover:bg-[#e3d9c8]"],
      pending: ["border-warning-border bg-warning-bg text-warning-text"],
      flagged: ["border-error-border bg-error-bg text-error-text"],
      featured: ["border-[#d9ccb8] bg-parchment text-ink-soft"]
    },
    size: {
      xs: ["h-4 px-1.5 text-[10px] leading-none"],
      sm: ["h-5 px-2 text-[11px] leading-none"],
      default: ["h-6 px-2.5 text-xs leading-none"],
      pill: ["h-8 px-3.5 text-sm leading-none"]
    }
  },
  defaultVariants: {
    variant: "default",
    size: "default"
  }
});
