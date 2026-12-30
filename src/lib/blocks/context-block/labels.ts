import type { ContextBlockLabels } from "./types";

/** Default English strings. Pass `labels` to `ContextBlock.Root` to override any of them. */
export const defaultLabels: ContextBlockLabels = {
  meterAria: "Context window",
  searchPlaceholder: "Search files, docs, chats",
  searchAria: "Search sources",
  typeFilterAria: "Source type",
  all: "All",
  sourcesAria: "Sources",
  noMatches: "Nothing matches your search",
  fullMode: "Full",
  excerptsMode: "Excerpts",
  clear: "Clear",
  attach: "Attach",
  relevantExcerpts: "Relevant excerpts",
  overWindowPrefix: "Over the window by",
  leftForAnswer: "left for the answer",
  typeLabels: { file: "Files", doc: "Docs", chat: "Chats" }
};
