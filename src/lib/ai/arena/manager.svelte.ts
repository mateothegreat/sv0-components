import type { ModelOption } from "../model-picker/types";
import { ArenaHandler } from "./handler.svelte";
import type { ArenaRunner } from "./stream";

/** Vote choices. A model id picks that model; the others are fixed. */
export type ArenaVote = string | "tie" | "none";

/**
 * Global arena state: the models, the current prompt, the round, and the vote. Works with one or
 * many handlers. Add or remove models at any time and the grid reflows.
 */
export class ArenaManager {
  handlers = $state<ArenaHandler[]>([]);
  prompt = $state("");
  round = $state(0);
  vote = $state<ArenaVote | null>(null);
  /**
   * Called with the new handler list after a model is added or removed. `Arena.Root` uses it to keep
   * its bound `handlers` in step with the manager.
   */
  onHandlersChange?: (handlers: ArenaHandler[]) => void;
  /** Models a pane can switch to. */
  models = $state<ModelOption[]>([]);
  /** Builds the runner for a model. Needed for a pane to switch models. */
  runnerFor = $state<((model: ModelOption) => ArenaRunner) | undefined>(undefined);

  constructor(handlers: ArenaHandler[] = []) {
    this.handlers = [...handlers];
  }

  /** True while any model is streaming. */
  get running(): boolean {
    return this.handlers.some((h) => h.status === "running");
  }

  /** Runs are allowed when there is a prompt, at least one model, and nothing is streaming. */
  get canRun(): boolean {
    return this.prompt.trim().length > 0 && this.handlers.length > 0 && !this.running;
  }

  /**
   * Adds a model. Ignores a duplicate id. If a round has already run, the new model answers the
   * current prompt straight away so it lines up with the others. Before the first round it waits.
   */
  add(handler: ArenaHandler): void {
    if (this.handlers.some((h) => h.id === handler.id)) return;
    this.handlers = [...this.handlers, handler];
    this.onHandlersChange?.(this.handlers);
    if (this.round > 0 && this.prompt.trim().length > 0) {
      void handler.start(this.prompt);
    }
  }

  /** Removes a model and stops its stream. */
  remove(id: string): void {
    const target = this.handlers.find((h) => h.id === id);
    target?.cancel();
    this.handlers = this.handlers.filter((h) => h.id !== id);
    this.onHandlersChange?.(this.handlers);
    if (this.vote === id) this.vote = null;
  }

  /** Starts a new round: every model streams the same prompt together. */
  async runAll(prompt: string = this.prompt): Promise<void> {
    if (prompt.trim().length === 0 || this.handlers.length === 0) return;
    this.prompt = prompt;
    this.round += 1;
    this.vote = null;
    await Promise.all(this.handlers.map((h) => h.start(prompt)));
  }

  /** Stops every stream. */
  cancelAll(): void {
    for (const handler of this.handlers) handler.cancel();
  }

  /** Points a pane at another model from `models`, using `runnerFor` for its runner. */
  switchModel(handler: ArenaHandler, modelId: string): void {
    const model = this.models.find((m) => m.id === modelId);
    if (!model || !this.runnerFor) return;
    handler.switchTo(model, this.runnerFor(model));
  }

  /** Records the vote for this round. */
  castVote(choice: ArenaVote): void {
    this.vote = choice;
  }
}
