import ImperativeSelect from "./api/_root.svelte";
import SelectRenderer from "./api/renderer.svelte";
import Content from "./content.svelte";
import Group from "./group.svelte";
import Item from "./item.svelte";
import Label from "./label.svelte";
import Root from "./root.svelte";
import Separator from "./separator.svelte";
import Trigger from "./trigger.svelte";

export const Select: {
  Root: typeof Root;
  Trigger: typeof Trigger;
  Content: typeof Content;
  Item: typeof Item;
  Group: typeof Group;
  Label: typeof Label;
  Separator: typeof Separator;
} = {
  Root,
  Trigger,
  Content,
  Item,
  Group,
  Label,
  Separator
};

export { ImperativeSelect, SelectRenderer };

export type * as API from "./api/types";
export type * as Types from "./types";
