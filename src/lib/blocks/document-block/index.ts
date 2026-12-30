import Callout from "./callout.svelte";
import Checklist from "./checklist.svelte";
import Footer from "./footer.svelte";
import Header from "./header.svelte";
import Paragraph from "./paragraph.svelte";
import Pill from "./pill.svelte";
import Quote from "./quote.svelte";
import Root from "./root.svelte";
import Section from "./section.svelte";
import Stats from "./stats.svelte";
import Table from "./table.svelte";

export type { DocumentChecklistItem, DocumentStat, DocumentTableRow, DocumentTone } from "./types";

/**
 * Document column. `Root` is the card; put `Header`, `Section`s, `Callout`, `Stats`, `Checklist`,
 * `Table`, `Quote`, `Paragraph` and `Footer` inside.
 */
export const DocumentBlock = {
  Root,
  Header,
  Section,
  Paragraph,
  Callout,
  Stats,
  Checklist,
  Table,
  Quote,
  Footer,
  Pill
};
