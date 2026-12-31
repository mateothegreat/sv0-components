import type { VariantProps } from "@sv0/stylesets";
import type { styleSet } from "./styleset";

/** Props that select a badge's look: `variant` and `size`. */
export type BadgeStyles = VariantProps<typeof styleSet>;

/** A badge's colour treatment, such as `default`, `outline` or `published`. */
export type BadgeVariant = NonNullable<BadgeStyles["variant"]>;

/** A badge's size: `default`, `xs`, `sm` or `pill`. */
export type BadgeSize = NonNullable<BadgeStyles["size"]>;
