import Grid from "./grid.svelte";
import Modal from "./modal.svelte";
import Pane from "./pane.svelte";
import Prompt from "./prompt.svelte";
import Root from "./root.svelte";
import Votes from "./votes.svelte";

export { ArenaHandler, type ArenaHandlerOptions, type ArenaStatus } from "./handler.svelte";
export { ArenaManager, type ArenaVote } from "./manager.svelte";
export { simulatedRunner, type ArenaRunner } from "./stream";

/**
 * Model arena: `Root` holds the state, then `Prompt`, `Grid` (of `Pane`s) and `Votes`.
 * `Modal` presents the whole arena in a dialog.
 */
export const Arena = {
  Root,
  Prompt,
  Grid,
  Pane,
  Votes,
  Modal
};
