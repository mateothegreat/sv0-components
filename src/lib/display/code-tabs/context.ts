import { getContext, setContext } from "svelte";
import type { CodeTabsState } from "./state.svelte";

const CODE_TABS_KEY = Symbol("code-tabs");

/** Provide the tabs state to children. Called by `CodeTab.Root`. */
export const setCodeTabs = (state: CodeTabsState): CodeTabsState => setContext(CODE_TABS_KEY, state);

/** Read the tabs state inside `CodeTab.Root`. Throws outside a root. */
export const useCodeTabs = (): CodeTabsState => {
  const state = getContext<CodeTabsState | undefined>(CODE_TABS_KEY);
  if (!state) throw new Error("CodeTab.Tab must be used inside <CodeTab.Root>.");
  return state;
};
