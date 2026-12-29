import { createStyleSet } from "@sv0/stylesets";

export const inputStyleSet = createStyleSet({
  base: "transition-all",
  variants: {
    padding: {
      default: "",
      withToggle: "pr-8",
      withCopy: "pr-8",
      withBoth: "pr-16"
    },
    disabled: {
      true: "pointer-events-none opacity-50"
    }
  },
  defaultVariants: {
    padding: "default"
  }
});

export const strengthBarStyleSet = createStyleSet({
  base: "h-full transition-all duration-500",
  variants: {
    score: {
      0: "bg-red-500",
      1: "bg-pink-500",
      2: "bg-yellow-500",
      3: "bg-yellow-500",
      4: "bg-lime-500"
    }
  },
  defaultVariants: {
    score: 0
  }
});
