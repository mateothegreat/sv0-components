import Callout from "./callout.svelte";
import Card from "./card.svelte";
import Footer from "./footer.svelte";
import Header from "./header.svelte";
import Image from "./image.svelte";
import Root from "./root.svelte";
import Row from "./row.svelte";

/**
 * Magazine blog index. `Root` holds a `Header`, a `Row` (an `Image` and a `Callout`) and a `Footer`
 * of `Card`s.
 */
export const BlogMagazine = {
  Root,
  Header,
  Row,
  Image,
  Callout,
  Footer,
  Card
};
