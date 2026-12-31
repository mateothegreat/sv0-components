import { createStyleSet } from "@sv0/stylesets";

/**
 * Priority pill styles. `priority` picks the colour; `medium` is the default.
 */
export const styleSet = createStyleSet({
  base: [
    // Layout and typography
    "inline-flex h-6 w-fit shrink-0 items-center justify-center rounded-full px-2.5 text-xs font-medium whitespace-nowrap",
    // Transitions
    "transition-colors"
  ],
  variants: {
    priority: {
      high: "bg-rose-100 text-rose-700 dark:bg-rose-500/15 dark:text-rose-300",
      medium:
        "bg-amber-100 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300",
      low: "bg-sky-100 text-sky-700 dark:bg-sky-500/15 dark:text-sky-300"
    }
  },
  defaultVariants: {
    priority: "medium"
  }
});
