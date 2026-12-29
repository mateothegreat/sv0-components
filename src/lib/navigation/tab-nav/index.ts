import type { Component } from "svelte";
import Root from "./root.svelte";
import Tab from "./tab.svelte";
import type { TabNavProps } from "./types";

export const TabNav: {
  Root: Component<TabNavProps<unknown>>;
  Tab: typeof Tab;
} = {
  Root,
  Tab
};
