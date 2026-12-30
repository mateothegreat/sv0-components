import Root from "./root.svelte";
import Tab from "./tab.svelte";

export type { CodeTabProps } from "./tab.svelte";
export type { CodeLang } from "../code/highlight";

/** Tabbed code block: `CodeTab.Root` holds one or more `CodeTab.Tab` children, each with a `title`. */
export const CodeTab = {
  Root,
  Tab
};
