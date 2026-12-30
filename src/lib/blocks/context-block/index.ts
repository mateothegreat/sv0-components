import Root from "./root.svelte";
import Header from "./parts/header.svelte";
import Readout from "./parts/readout.svelte";
import Meter from "./parts/meter.svelte";
import Status from "./parts/status.svelte";
import Toolbar from "./parts/toolbar.svelte";
import List from "./parts/list.svelte";
import Row from "./parts/row.svelte";
import ModeToggle from "./parts/mode-toggle.svelte";
import Footer from "./parts/footer.svelte";

export type { ContextBlockLabels, ContextItem, ContextItemType, ContextMode, ContextReserved } from "./types";
export { formatContextTokens } from "./math";

/**
 * Context picker. Compose `Root` with `Header`, `Readout`, `Meter`, `Status`, `Toolbar`, `List`
 * and `Footer`; each part reads shared state from the root.
 */
export const ContextBlock = {
  Root,
  Header,
  Readout,
  Meter,
  Status,
  Toolbar,
  List,
  Row,
  ModeToggle,
  Footer
};
