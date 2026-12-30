export type VerticalSide = "top" | "bottom";
export type AutoVerticalSide = VerticalSide | "auto";
export type FourWaySide = "top" | "bottom" | "left" | "right";
export type AutoFourWaySide = FourWaySide | "auto";

export interface DropdownPlacementOptions {
  /** Estimated or measured dropdown height in pixels (defaults to 240). */
  contentHeight?: number;
  /** Extra breathing room from the viewport edge in pixels (defaults to 12). */
  margin?: number;
  /** Fallback direction when trigger geometry or viewport height is unavailable. */
  fallback?: VerticalSide;
  /** Explicit viewport height override (useful for unit tests). */
  viewportHeight?: number;
}

const DEFAULT_CONTENT_HEIGHT = 240;
const DEFAULT_MARGIN = 12;

/**
 * Picks `"top"` or `"bottom"` from a trigger element's viewport rect. Prefers opening downward when
 * there is enough space below; flips upward when space below is insufficient and there is more room
 * above.
 */
export function computeAutoVerticalSide(
  rect: Pick<DOMRectReadOnly, "top" | "bottom">,
  viewportHeight: number,
  options: Pick<DropdownPlacementOptions, "contentHeight" | "margin" | "fallback"> = {}
): VerticalSide {
  const fallback = options.fallback ?? "bottom";
  if (!Number.isFinite(viewportHeight) || viewportHeight <= 0) return fallback;

  const contentHeight = typeof options.contentHeight === "number" && Number.isFinite(options.contentHeight) && options.contentHeight > 0 ? options.contentHeight : DEFAULT_CONTENT_HEIGHT;
  const margin = typeof options.margin === "number" && Number.isFinite(options.margin) && options.margin >= 0 ? options.margin : DEFAULT_MARGIN;

  const spaceAbove = Math.max(0, rect.top);
  const spaceBelow = Math.max(0, viewportHeight - rect.bottom);
  const required = contentHeight + margin;

  if (spaceBelow >= required) return "bottom";
  if (spaceAbove >= required) return "top";
  return spaceAbove > spaceBelow ? "top" : "bottom";
}

export function resolveDropdownSide(side: AutoVerticalSide, triggerEl: HTMLElement | null | undefined, options?: DropdownPlacementOptions): VerticalSide;
export function resolveDropdownSide(side: AutoFourWaySide, triggerEl: HTMLElement | null | undefined, options?: DropdownPlacementOptions): FourWaySide;
export function resolveDropdownSide(side: AutoFourWaySide, triggerEl: HTMLElement | null | undefined, options: DropdownPlacementOptions = {}): FourWaySide {
  if (side !== "auto") return side;

  const fallback = options.fallback ?? "bottom";
  if (!triggerEl || typeof triggerEl.getBoundingClientRect !== "function") {
    return fallback;
  }

  const viewportHeight = typeof options.viewportHeight === "number" ? options.viewportHeight : typeof window !== "undefined" ? window.innerHeight : 0;

  if (!Number.isFinite(viewportHeight) || viewportHeight <= 0) {
    return fallback;
  }

  return computeAutoVerticalSide(triggerEl.getBoundingClientRect(), viewportHeight, options);
}
