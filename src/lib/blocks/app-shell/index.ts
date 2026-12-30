import Body from "./body.svelte";
import Header from "./header.svelte";
import Main from "./main.svelte";
import Panel from "./panel.svelte";
import Root from "./root.svelte";
import Sidebar from "./sidebar.svelte";

/**
 * App shell: `Root` frames a `Header` and a `Body`; the body holds `Sidebar` (left),
 * `Main` (middle) and `Panel` (right). Sidebar and panel collapse below their breakpoints.
 */
export const AppShell = {
  Root,
  Header,
  Body,
  Sidebar,
  Main,
  Panel
};
