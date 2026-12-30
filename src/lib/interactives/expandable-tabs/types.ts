import type { Component } from "svelte";
import type { WithOptionalClass } from "@sv0/components/utils/props";

/** A tab that shows an icon, and its label when selected. */
export type ExpandableTab = {
  /** Discriminator. Omit or set to `"tab"`. */
  type?: "tab";
  /** Unique value. Reported by `onValueChange`. */
  value: string;
  /** Shown next to the icon while the tab is selected. Also used as the accessible name. */
  label: string;
  /** Icon component rendered in the tab. */
  icon: Component<WithOptionalClass>;
};

/** A divider between groups of tabs. */
export type ExpandableTabSeparator = {
  /** Discriminator. Always `"separator"`. */
  type: "separator";
};

export type ExpandableTabItem = ExpandableTab | ExpandableTabSeparator;

export const isSeparator = (item: ExpandableTabItem): item is ExpandableTabSeparator => item.type === "separator";
