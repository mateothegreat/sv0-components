import { Drawer as DrawerPrimitive } from "vaul-svelte";
import type { Component } from "svelte";

import Close from "./drawer-close.svelte";
import Content from "./drawer-content.svelte";
import Description from "./drawer-description.svelte";
import Footer from "./drawer-footer.svelte";
import Header from "./drawer-header.svelte";
import NestedRoot from "./drawer-nested.svelte";
import Overlay from "./drawer-overlay.svelte";
import Title from "./drawer-title.svelte";
import Trigger from "./drawer-trigger.svelte";
import Root from "./drawer.svelte";

const Portal: typeof DrawerPrimitive.Portal = DrawerPrimitive.Portal;

export const Drawer: {
  Root: typeof Root;
  NestedRoot: typeof NestedRoot;
  Content: typeof Content;
  Description: Component<DrawerPrimitive.DescriptionProps>;
  Overlay: typeof Overlay;
  Footer: typeof Footer;
  Header: typeof Header;
  Title: Component<DrawerPrimitive.TitleProps>;
  Trigger: typeof Trigger;
  Portal: typeof Portal;
  Close: Component<DrawerPrimitive.CloseProps>;
} = {
  Root,
  NestedRoot,
  Content,
  Description,
  Overlay,
  Footer,
  Header,
  Title,
  Trigger,
  Portal,
  Close
};
