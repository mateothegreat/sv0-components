import Content from "./content.svelte";
import Footer from "./footer.svelte";
import MainItem from "./main-item.svelte";
import Main from "./main.svelte";
import Root from "./root.svelte";
import Row from "./row.svelte";
import Title from "./title.svelte";
import Widget from "./widget.svelte";

export type { AppSidebarContext } from "./context";
export { useAppSidebar } from "./context";

/**
 * App sidebar, composed from parts. `Root` frames the sidebar and holds the collapsed state; inside
 * it go `Title`, `Main` (with `MainItem`s), `Content` (with `Row`s and an optional `Widget`) and
 * `Footer`.
 */
export const AppSidebar = {
  Root,
  Title,
  Main,
  MainItem,
  Content,
  Row,
  Widget,
  Footer
};
