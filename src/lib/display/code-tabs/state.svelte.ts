import type { CodeLang } from "../code/highlight";

/** One tab as registered by a `CodeTab.Tab`. Getters keep it in sync with the tab's props. */
export type CodeTabEntry = {
  /** Unique id from `nextTabId()`. */
  id: string;
  readonly title: string;
  readonly code: string;
  readonly lang: CodeLang;
  readonly highlight: number[];
};

let sequence = 0;

/** Returns a unique id for a tab. */
export const nextTabId = (): string => `code-tab-${++sequence}`;

/**
 * Shared state between `CodeTab.Root` and its `CodeTab.Tab` children.
 * Tabs register in mount order; the Root shows the one whose title matches `value`.
 */
export class CodeTabsState {
  /** Registered tabs in mount order. Replaced, not mutated, so updates are tracked. */
  entries = $state.raw<CodeTabEntry[]>([]);

  register(entry: CodeTabEntry): void {
    this.entries = [...this.entries, entry];
  }

  unregister(id: string): void {
    this.entries = this.entries.filter((e) => e.id !== id);
  }
}
