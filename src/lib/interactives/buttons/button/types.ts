import type { VariantProps } from "@sv0/stylesets";
import type { styleSet } from "./styleset";

export type ButtonStyles = VariantProps<typeof styleSet>;

export type Button = {
  href?: string;
  disabled?: boolean;
};
