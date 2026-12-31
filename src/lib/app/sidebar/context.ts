import { getContext, setContext } from "svelte";

/**
 * State shared from `AppSidebar.Root` to its parts. Getters keep the values reactive.
 */
export type AppSidebarContext = {
  /** Whether the sidebar can collapse at all. */
  readonly collapsible: boolean;
  /** Whether the sidebar is currently collapsed. */
  readonly collapsed: boolean;
  /** Flip between collapsed and expanded. No-op when `collapsible` is false. */
  toggle: () => void;
};

const KEY = Symbol("app-sidebar");

/**
 * Provide the sidebar state to descendant parts. Called once by `AppSidebar.Root`.
 *
 * @param state - Reactive sidebar state.
 */
export const provideAppSidebar = (state: AppSidebarContext): void => {
  setContext(KEY, state);
};

/**
 * Read the sidebar state from the nearest `AppSidebar.Root`.
 *
 * @returns The sidebar state, or `undefined` when used outside a root.
 */
export const useAppSidebar = (): AppSidebarContext | undefined =>
  getContext<AppSidebarContext | undefined>(KEY);
