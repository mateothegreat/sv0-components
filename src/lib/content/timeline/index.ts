import Item from "./item.svelte";
import Items from "./items.svelte";
import Root from "./root.svelte";

export type { TimelineState } from "./types";

/** Timeline of events. `Root` is the card, `Items` the ordered list, `Item` one event. */
export const Timeline = {
  Root,
  Items,
  Item
};
