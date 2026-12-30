import Box from "./box.svelte";
import Root from "./root.svelte";
import Row from "./row.svelte";

/** Bento grid. `Root` stacks rows, `Row` holds boxes, and each `Box` takes width from its `span`. */
export const Bento = {
  Root,
  Row,
  Box
};
