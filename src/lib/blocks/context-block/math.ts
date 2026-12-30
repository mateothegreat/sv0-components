import type { ContextItem, ContextItemType, ContextMode } from "./types";

/** Segment colours: brand blue, indigo, purple, teal, green, bronze. No red or orange, so a segment never reads as the overflow warning. */
export const palette = ["var(--brand)", "#5e5ce6", "#bf5af2", "#40c8e0", "#30c05a", "#a2845e"];

/** Compact token count: 812, 18.4k, 128k. */
export const formatContextTokens = (n: number): string =>
  n < 1000 ? `${Math.round(n)}` : `${(n / 1000).toFixed(n < 100_000 ? 1 : 0)}k`;

/** Cost of one item in the given mode. Falls back to the whole item when no excerpt exists. */
export const costOf = (item: ContextItem, mode: ContextMode | undefined): number =>
  mode === "excerpts" && item.excerpt ? item.excerpt.tokens : item.tokens;

/** Colour of an item: its own, else the palette by its position in the full list. */
export const colorOf = (item: ContextItem, index: number): string =>
  item.color ?? palette[index % palette.length];

/** One coloured stretch of the bar, in tokens. */
export type ContextSegment = {
  id: string;
  start: number;
  end: number;
  tokens: number;
  color: string;
};

/** Lays the selected items out one after another, after the reserved part. Unknown ids are skipped. */
export const layoutSegments = (
  selectedIds: string[],
  items: ContextItem[],
  modes: Record<string, ContextMode>,
  base: number,
): { segments: ContextSegment[]; used: number } => {
  const index = new Map(items.map((item, i) => [item.id, i]));
  const segments: ContextSegment[] = [];
  let cursor = base;
  for (const id of selectedIds) {
    const i = index.get(id);
    if (i === undefined) continue;
    const item = items[i];
    const tokens = costOf(item, modes[id]);
    segments.push({ id, start: cursor, end: cursor + tokens, tokens, color: colorOf(item, i) });
    cursor += tokens;
  }
  return { segments, used: cursor };
};

/** Bar scale in tokens. Past the limit the scale stretches, so the overflow stays visible. */
export const domainOf = (limit: number, used: number): number => Math.max(limit, used);

/** Share of the limit, rounded. */
export const percentOf = (used: number, limit: number): number =>
  limit > 0 ? Math.round((used / limit) * 100) : 0;

/** Share of the limit for a single item, never below 1%. */
export const segmentPercentOf = (tokens: number, limit: number): number =>
  limit > 0 ? Math.max(1, Math.round((tokens / limit) * 100)) : 0;

/**
 * `inset()` clip for a stretch of the bar, `width` px wide. A 1px gap on each inner edge keeps
 * neighbours apart. Returns an empty string until the bar has been measured.
 */
export const clipFor = (start: number, end: number, domain: number, width: number): string => {
  if (width <= 0 || domain <= 0) return "";
  const px = (tokens: number) => (tokens / domain) * width;
  const left = Math.max(0, px(start) + (start > 0 ? 1 : 0));
  const right = Math.max(0, width - px(end) + (end < domain ? 1 : 0));
  return `inset(0px ${right.toFixed(2)}px 0px ${left.toFixed(2)}px round 3px)`;
};

/** Item types present in the list, in the order of `labels`. */
export const presentTypes = (
  items: ContextItem[],
  order: ContextItemType[] = ["file", "doc", "chat"],
): ContextItemType[] => order.filter((t) => items.some((item) => item.type === t));

/** Items matching the type filter and the search text. Search covers name and detail. */
export const filterItems = (
  items: ContextItem[],
  filter: ContextItemType | "all",
  query: string,
): ContextItem[] => {
  const q = query.trim().toLowerCase();
  return items.filter(
    (item) =>
      (filter === "all" || item.type === filter) &&
      (!q || item.name.toLowerCase().includes(q) || (item.detail?.toLowerCase().includes(q) ?? false)),
  );
};
