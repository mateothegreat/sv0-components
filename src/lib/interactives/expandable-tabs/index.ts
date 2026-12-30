import Root from "./root.svelte";

export { isSeparator } from "./types";
export type { ExpandableTab, ExpandableTabItem, ExpandableTabSeparator } from "./types";

/** Icon tabs that expand the selected one to show its label. */
export const ExpandableTabs = Root;
export default Root;
