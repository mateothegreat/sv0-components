import type { WithOptionalChildren, WithOptionalClass } from "@sv0/components/utils/props";

export type CommandPalleteProps<T> = {
  selected?: T;
  onclick?: () => void;
  ref?: HTMLDivElement | null;
} & WithOptionalChildren & WithOptionalClass;
