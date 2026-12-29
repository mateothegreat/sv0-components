import { Menubar as MenubarPrimitive } from "bits-ui";
import type { Component } from "svelte";
import CheckboxItem from "./menubar-checkbox-item.svelte";
import Content from "./menubar-content.svelte";
import GroupHeading from "./menubar-group-heading.svelte";
import Group from "./menubar-group.svelte";
import Item from "./menubar-item.svelte";
import Label from "./menubar-label.svelte";
import RadioItem from "./menubar-radio-item.svelte";
import Separator from "./menubar-separator.svelte";
import Shortcut from "./menubar-shortcut.svelte";
import SubContent from "./menubar-sub-content.svelte";
import SubTrigger from "./menubar-sub-trigger.svelte";
import Trigger from "./menubar-trigger.svelte";
import Root from "./menubar.svelte";

const Menu = MenubarPrimitive.Menu;
const Sub = MenubarPrimitive.Sub;
const RadioGroup = MenubarPrimitive.RadioGroup;

export const Menubar: {
  Root: typeof Root;
  CheckboxItem: typeof CheckboxItem;
  Content: typeof Content;
  Item: typeof Item;
  RadioItem: typeof RadioItem;
  Separator: typeof Separator;
  Shortcut: typeof Shortcut;
  SubContent: typeof SubContent;
  SubTrigger: typeof SubTrigger;
  Trigger: typeof Trigger;
  Menu: Component<MenubarPrimitive.MenuProps>;
  Group: typeof Group;
  Sub: Component<MenubarPrimitive.SubProps>;
  RadioGroup: Component<MenubarPrimitive.RadioGroupProps>;
  Label: typeof Label;
  GroupHeading: typeof GroupHeading;
} = {
  Root,
  CheckboxItem,
  Content,
  Item,
  RadioItem,
  Separator,
  Shortcut,
  SubContent,
  SubTrigger,
  Trigger,
  Menu,
  Group,
  Sub,
  RadioGroup,
  Label,
  GroupHeading
};
