import Item from "./item.svelte";
import ItemContent from "./item-content.svelte";
import ItemHeader from "./item-header.svelte";
import ItemTime from "./item-time.svelte";
import ItemTitle from "./item-title.svelte";
import Root from "./root.svelte";

/**
 * Activity log, composed from parts: `Root` holds the list, each `Item` is one row, and a row is
 * built from `ItemHeader` (with `ItemTitle` and `ItemTime`) and `ItemContent`.
 */
export const ActivityFeed = {
  Root,
  Item,
  ItemHeader,
  ItemTitle,
  ItemTime,
  ItemContent
};
