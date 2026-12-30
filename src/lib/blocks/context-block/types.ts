/** Kind of source. Drives the type filter and the row icon. */
export type ContextItemType = "file" | "doc" | "chat";

/** `full` sends the whole item; `excerpts` sends only the parts the model suggested. */
export type ContextMode = "full" | "excerpts";

/** A source that can go into the model's context. */
export type ContextItem = {
  /** Unique id. Reported back through `selected` and `onAttach`. */
  id: string;
  /** Display name, e.g. "Chargeback policy v3". */
  name: string;
  /** Source kind. */
  type: ContextItemType;
  /** Secondary line, e.g. "Notion · edited 2 d ago". */
  detail?: string;
  /** Token cost of the whole item. */
  tokens: number;
  /** Suggested excerpts. When given, the item can switch to `excerpts` mode. */
  excerpt?: {
    /** Token cost of the excerpts. */
    tokens: number;
    /** Which parts, e.g. "§4 Win-back window, §7 Evidence". */
    note?: string;
  };
  /** CSS colour of its segment in the bar. Defaults to the palette by position. */
  color?: string;
};

/** Reserved part of the window that is not a source: system prompt, chat so far. */
export type ContextReserved = {
  /** Label shown next to the reserved amount. */
  label: string;
  /** Tokens reserved. Drawn grey, first in the bar. */
  tokens: number;
};

/** Strings used by the block. Override any to localize. */
export type ContextBlockLabels = {
  meterAria: string;
  searchPlaceholder: string;
  searchAria: string;
  typeFilterAria: string;
  all: string;
  sourcesAria: string;
  noMatches: string;
  fullMode: string;
  excerptsMode: string;
  clear: string;
  attach: string;
  relevantExcerpts: string;
  overWindowPrefix: string;
  leftForAnswer: string;
  typeLabels: Record<ContextItemType, string>;
};

/** Props of `ContextBlock.Root`, excluding children and class. */
export type ContextBlockProps = {
  /** Sources that can go into context. */
  items: ContextItem[];
  /** The model's context window, in tokens. */
  limit: number;
  /** Part of the window already spoken for: system prompt and chat so far. */
  reserved?: ContextReserved;
  /** Selected item ids, in pick order (bindable). The bar fills in that order. */
  selected?: string[];
  /** Mode per item id (bindable). Items left out are sent in full. */
  modes?: Record<string, ContextMode>;
  /** Id the agent points at: emphasised until someone hovers. */
  highlightedId?: string | null;
  /** Called with the selected ids and modes when Attach is pressed. */
  onAttach?: (ids: string[], modes: Record<string, ContextMode>) => void;
  /** Partial overrides for the default strings. */
  labels?: Partial<ContextBlockLabels>;
  /** Formats token counts. @default formatContextTokens */
  formatTokens?: (tokens: number) => string;
};
