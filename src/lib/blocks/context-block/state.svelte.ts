import { filterItems, layoutSegments, domainOf, percentOf, presentTypes } from "./math";
import type { ContextBlockLabels, ContextItem, ContextItemType, ContextMode, ContextReserved } from "./types";

/** Live values and actions the block reads from its root. Each is a getter, so reads stay reactive. */
export type ContextBlockConfig = {
  items: () => ContextItem[];
  limit: () => number;
  reserved: () => ContextReserved | undefined;
  selected: () => string[];
  setSelected: (ids: string[]) => void;
  modes: () => Record<string, ContextMode>;
  setModes: (modes: Record<string, ContextMode>) => void;
  highlightedId: () => string | null;
  onAttach: () => ((ids: string[], modes: Record<string, ContextMode>) => void) | undefined;
  labels: () => ContextBlockLabels;
  formatTokens: () => (tokens: number) => string;
};

/**
 * Shared state for one ContextBlock. Parts read it through context instead of props.
 */
export class ContextBlockState {
  readonly #config: ContextBlockConfig;

  /** Row under the pointer, or the bar segment being hovered. */
  hoverId = $state<string | null>(null);
  /** Search text. */
  query = $state("");
  /** Type filter. */
  filter = $state<"all" | ContextItemType>("all");

  constructor(config: ContextBlockConfig) {
    this.#config = config;
  }

  get labels(): ContextBlockLabels {
    return this.#config.labels();
  }

  /** Formats a token count with the root's formatter. */
  format(tokens: number): string {
    return this.#config.formatTokens()(tokens);
  }

  get items(): ContextItem[] {
    return this.#config.items();
  }

  get limit(): number {
    return this.#config.limit();
  }

  get reserved(): ContextReserved | undefined {
    return this.#config.reserved();
  }

  /** Selected ids that still exist, in pick order. */
  get selected(): string[] {
    const known = new Set(this.items.map((item) => item.id));
    return this.#config.selected().filter((id) => known.has(id));
  }

  isSelected(id: string): boolean {
    return this.selected.includes(id);
  }

  toggle(id: string): void {
    const current = this.selected;
    this.#config.setSelected(current.includes(id) ? current.filter((x) => x !== id) : [...current, id]);
  }

  clear(): void {
    this.#config.setSelected([]);
  }

  modeOf(id: string): ContextMode {
    return this.#config.modes()[id] ?? "full";
  }

  setMode(id: string, mode: ContextMode): void {
    this.#config.setModes({ ...this.#config.modes(), [id]: mode });
  }

  /** Bar layout for the current selection and modes. */
  get layout() {
    return layoutSegments(this.selected, this.items, this.#config.modes(), this.reserved?.tokens ?? 0);
  }

  get used(): number {
    return this.layout.used;
  }

  get over(): boolean {
    return this.used > this.limit;
  }

  get domain(): number {
    return domainOf(this.limit, this.used);
  }

  get percent(): number {
    return percentOf(this.used, this.limit);
  }

  /** Tokens picked by the person, without the reserved part. */
  get picked(): number {
    return this.used - (this.reserved?.tokens ?? 0);
  }

  /** Id to emphasise: a hover wins, else the agent's pointer. */
  get activeId(): string | null {
    return this.hoverId ?? this.#config.highlightedId();
  }

  /** Segment shown in the readout. The agent's pointer gives way to an overflow warning. */
  get readoutSegment() {
    const id = this.activeId;
    const seg = this.layout.segments.find((s) => s.id === id);
    if (!seg) return null;
    return this.hoverId || !this.over ? seg : null;
  }

  get visible(): ContextItem[] {
    return filterItems(this.items, this.filter, this.query);
  }

  get types(): ContextItemType[] {
    return presentTypes(this.items);
  }

  /** Calls `onAttach` unless nothing is picked or the window is over. */
  attach(): void {
    const handler = this.#config.onAttach();
    if (!handler || this.selected.length === 0 || this.over) return;
    handler(this.selected, this.#config.modes());
  }
}
