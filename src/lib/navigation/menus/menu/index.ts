import type { Component } from "svelte";
import Brand from "./brand.svelte";
import MenuDropdown from "./menu-dropdown.svelte";
import MenuItem from "./menu-item.svelte";
import MobileMenu from "./mobile-menu.svelte";
import Root from "./root.svelte";
import type { NavigationMenuProps } from "./types";

export const NavigationMenu: {
  Root: Component<NavigationMenuProps>;
  Brand: typeof Brand;
  MenuItem: typeof MenuItem;
  MenuDropdown: typeof MenuDropdown;
  MobileMenu: typeof MobileMenu;
} = {
  Root,
  Brand,
  MenuItem,
  MenuDropdown,
  MobileMenu
};

export default NavigationMenu;

export type * as Types from "./types";
