import type { WithChildren } from "@sv0/components/utils/props";

export type TabNavProps<T> = {
  selected?: T;
  class?: string;
  onclick?: () => void;
} & WithChildren;
