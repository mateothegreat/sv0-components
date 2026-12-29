import { DropdownMenu as DropdownMenuPrimitive } from "bits-ui";
import type { Component } from "svelte";
import CheckboxItem from "./dropdown-menu-checkbox-item.svelte";
import Content from "./dropdown-menu-content.svelte";
import GroupHeading from "./dropdown-menu-group-heading.svelte";
import Group from "./dropdown-menu-group.svelte";
import Item from "./dropdown-menu-item.svelte";
import Label from "./dropdown-menu-label.svelte";
import RadioGroup from "./dropdown-menu-radio-group.svelte";
import RadioItem from "./dropdown-menu-radio-item.svelte";
import Separator from "./dropdown-menu-separator.svelte";
import Shortcut from "./dropdown-menu-shortcut.svelte";
import SubContent from "./dropdown-menu-sub-content.svelte";
import SubTrigger from "./dropdown-menu-sub-trigger.svelte";
import Trigger from "./dropdown-menu-trigger.svelte";
const Sub = DropdownMenuPrimitive.Sub;
const Root = DropdownMenuPrimitive.Root;

export const DropdownMenu: {
  CheckboxItem: typeof CheckboxItem;
  Content: typeof Content;
  Root: Component<DropdownMenuPrimitive.RootProps>;
  Sub: Component<DropdownMenuPrimitive.SubProps>;
  SubContent: typeof SubContent;
  SubTrigger: typeof SubTrigger;
  Trigger: typeof Trigger;
  Group: typeof Group;
  GroupHeading: typeof GroupHeading;
  Item: typeof Item;
  Label: typeof Label;
  RadioGroup: typeof RadioGroup;
  RadioItem: typeof RadioItem;
  Separator: typeof Separator;
  Shortcut: typeof Shortcut;
} = {
  CheckboxItem,
  Content,
  Root,
  Sub,
  SubContent,
  SubTrigger,
  Trigger,
  Group,
  GroupHeading,
  Item,
  Label,
  RadioGroup,
  RadioItem,
  Separator,
  Shortcut
};
