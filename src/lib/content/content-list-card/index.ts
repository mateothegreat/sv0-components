import Item from "./item.svelte";
import List from "./list.svelte";
import Root from "./root.svelte";
import Title from "./title.svelte";

/** Card with a label and a numbered list. `Root` holds `Title` and `List`; `List` holds `Item`s. */
export const ContentListCard = {
  Root,
  Title,
  List,
  Item
};
