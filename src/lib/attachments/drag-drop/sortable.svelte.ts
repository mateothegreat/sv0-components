import { dragDropState } from "./state.svelte";

export type DropPosition = "before" | "after";

/**
 * Which directions a sortable can move in.
 * - `both`: any direction (default).
 * - `vertical`: up and down only. Drops are rejected when the pointer leaves the item's horizontal
 *   span, so an item cannot be moved sideways. Position is read from the Y coordinate.
 * - `horizontal`: left and right only, the mirror of `vertical`.
 */
export type SortableAxis = "both" | "vertical" | "horizontal";

export type SortableHandlers<T = unknown> = {
  /**
   * Called when drag starts on this element.
   */
  dragStart?: (data: T, e?: DragEvent) => void;

  /**
   * Called when drag ends on this element.
   */
  dragEnd?: (data: T, e?: DragEvent) => void;

  /**
   * Called when something is dropped on this element.
   * Provides the dragged data, drop position, and target data.
   */
  drop?: (draggedData: T, position: DropPosition, targetData: T, e?: DragEvent) => void;

  /**
   * Called when a dragged item is over this element.
   * Provides the drop position for visual feedback.
   */
  over?: (draggedData: T, position: DropPosition, targetData: T, e?: DragEvent) => void;

  /**
   * Called when a dragged item leaves this element.
   */
  leave?: (data: T, e?: DragEvent) => void;
};

export type SortableOptions<T = unknown> = {
  /**
   * The data associated with this sortable element.
   */
  data: T;

  /**
   * Event handlers for sortable interactions.
   */
  handlers?: SortableHandlers<T>;

  /**
   * Whether this element can be dragged.
   * @default true
   */
  draggable?: boolean;

  /**
   * Whether this element can accept drops.
   * @default true
   */
  droppable?: boolean;

  /**
   * Restricts reordering to one direction. Use `"vertical"` for lists.
   * @default "both"
   */
  axis?: SortableAxis;
};

export type SortableState = {
  dragging: boolean;
  over: boolean;
  position: DropPosition | null;
};

/**
 * Creates a sortable attachment that combines draggable and droppable
 * with position detection for reordering elements.
 */
export function sortable<T = unknown>(options: SortableOptions<T>): (element: Element) => () => void {
  return (element: Element) => {
    const el = element as HTMLElement;
    const { data, handlers, draggable = true, droppable = true, axis = "both" } = options;

    const state = $state<SortableState>({
      dragging: false,
      over: false,
      position: null
    });

    const updateDataAttrs = () => {
      el.dataset.dragging = state.dragging.toString();
      el.dataset.over = state.over.toString();
      if (state.position) {
        el.dataset.position = state.position;
      } else {
        delete el.dataset.position;
      }
    };

    /**
     * Determine drop position based on mouse Y coordinate.
     */
    const getDropPosition = (e: DragEvent): DropPosition => {
      const rect = el.getBoundingClientRect();
      if (axis === "horizontal") {
        const midpoint = rect.left + rect.width / 2;
        return e.clientX < midpoint ? "before" : "after";
      }
      const midpoint = rect.top + rect.height / 2;
      return e.clientY < midpoint ? "before" : "after";
    };

    /**
     * Whether the pointer is inside the lane this axis allows. A vertical sortable only accepts the
     * pointer within its own horizontal span, so the item cannot be dropped to the side.
     */
    const inLane = (e: DragEvent): boolean => {
      if (axis === "both") return true;
      const rect = el.getBoundingClientRect();
      if (axis === "vertical") return e.clientX >= rect.left && e.clientX <= rect.right;
      return e.clientY >= rect.top && e.clientY <= rect.bottom;
    };

    /** Clears the hover state without accepting a drop. */
    const clearOver = (): void => {
      if (!state.over && !state.position) return;
      state.over = false;
      state.position = null;
      updateDataAttrs();
    };

    // Define handlers outside of if blocks so they're accessible in cleanup
    const handleDragStart = (e: DragEvent): void => {
      dragDropState.setData(data);
      state.dragging = true;
      updateDataAttrs();
      handlers?.dragStart?.(data, e);
    };

    const handleDragEnd = (e: DragEvent): void => {
      state.dragging = false;
      updateDataAttrs();
      handlers?.dragEnd?.(data, e);
    };

    const handleDragEnter = (e: DragEvent): void => {
      const draggedData = dragDropState.getData<T>();

      // Don't allow dropping on itself, or outside the allowed axis
      if (draggedData === data || !inLane(e)) {
        clearOver();
        return;
      }
      e.preventDefault();

      state.over = true;
      state.position = getDropPosition(e);
      updateDataAttrs();
    };

    const handleDragOver = (e: DragEvent): void => {
      const draggedData = dragDropState.getData<T>();

      // Don't allow dropping on itself, or outside the allowed axis. Not calling preventDefault
      // tells the browser this is not a drop target.
      if (draggedData === data || !inLane(e)) {
        clearOver();
        return;
      }
      e.preventDefault();

      const position = getDropPosition(e);
      if (state.position !== position) {
        state.position = position;
        updateDataAttrs();
      }

      handlers?.over?.(draggedData, position, data, e);
    };

    const handleDragLeave = (e: DragEvent): void => {
      // Only clear state if we're actually leaving the element
      const relatedTarget = e.relatedTarget as Node | null;
      if (relatedTarget && el.contains(relatedTarget)) {
        return;
      }

      state.over = false;
      state.position = null;
      updateDataAttrs();

      const draggedData = dragDropState.getData<T>();
      handlers?.leave?.(draggedData, e);
    };

    const handleDrop = (e: DragEvent): void => {
      e.preventDefault();
      const draggedData = dragDropState.getData<T>();

      if (!inLane(e)) {
        clearOver();
        return;
      }

      // Don't allow dropping on itself
      if (draggedData === data) {
        state.over = false;
        state.position = null;
        updateDataAttrs();
        return;
      }

      const position = state.position || getDropPosition(e);

      handlers?.drop?.(draggedData, position, data, e);

      state.over = false;
      state.position = null;
      updateDataAttrs();
    };

    // Draggable functionality
    if (draggable) {
      el.draggable = true;
      el.addEventListener("dragstart", handleDragStart);
      el.addEventListener("dragend", handleDragEnd);
    }

    // Droppable functionality
    if (droppable) {
      el.addEventListener("dragenter", handleDragEnter);
      el.addEventListener("dragover", handleDragOver);
      el.addEventListener("dragleave", handleDragLeave);
      el.addEventListener("drop", handleDrop);
    }

    // Cleanup
    return () => {
      if (draggable) {
        el.removeEventListener("dragstart", handleDragStart);
        el.removeEventListener("dragend", handleDragEnd);
      }
      if (droppable) {
        el.removeEventListener("dragenter", handleDragEnter);
        el.removeEventListener("dragover", handleDragOver);
        el.removeEventListener("dragleave", handleDragLeave);
        el.removeEventListener("drop", handleDrop);
      }
    };
  };
}
