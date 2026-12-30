import type { ArenaRunner } from "./stream";

/** Lifecycle of one model's answer. */
export type ArenaStatus = "idle" | "running" | "done" | "failed" | "cancelled";

/** Options for one model in the arena. */
export type ArenaHandlerOptions = {
  /** Unique id, used for votes. */
  id: string;
  /** Name shown in the pane, e.g. "Claude Sonnet 5.5". */
  label: string;
  /** Id of the model this pane runs. Defaults to `id`. */
  modelId?: string;
  /** Streams the answer. */
  run: ArenaRunner;
};

/**
 * Runs one model: streams its answer into `output`, records first-token time and throughput, and
 * supports cancel and retry. One handler per model; the manager owns the list.
 */
export class ArenaHandler {
  readonly id: string;
  /** Model id this pane runs. Changes when the pane switches models. */
  modelId = $state("");
  label = $state("");
  run: ArenaRunner;

  status = $state<ArenaStatus>("idle");
  output = $state("");
  error = $state<string | null>(null);
  firstTokenMs = $state<number | null>(null);
  elapsedMs = $state(0);
  chunks = $state(0);

  #controller: AbortController | undefined;
  #prompt = "";

  constructor(options: ArenaHandlerOptions) {
    this.id = options.id;
    this.modelId = options.modelId ?? options.id;
    this.label = options.label;
    this.run = options.run;
  }

  /**
   * Points this pane at another model. Any run in progress is cancelled and the output is cleared,
   * so the next run uses the new model's runner.
   */
  switchTo(model: { id: string; name: string }, run: ArenaRunner): void {
    this.cancel();
    this.modelId = model.id;
    this.label = model.name;
    this.run = run;
    this.output = "";
    this.error = null;
    this.status = "idle";
    this.firstTokenMs = null;
    this.elapsedMs = 0;
    this.chunks = 0;
  }

  /** Tokens per second, counting one token per chunk. `null` until the stream has produced output. */
  get throughput(): number | null {
    if (this.chunks === 0 || this.elapsedMs === 0) return null;
    return this.chunks / (this.elapsedMs / 1000);
  }

  /** Streams the answer for `prompt`. Any run already in progress is cancelled first. */
  async start(prompt: string): Promise<void> {
    this.cancel();
    this.#prompt = prompt;
    this.output = "";
    this.error = null;
    this.firstTokenMs = null;
    this.elapsedMs = 0;
    this.chunks = 0;

    const controller = new AbortController();
    this.#controller = controller;
    this.status = "running";
    const began = performance.now();

    try {
      for await (const chunk of this.run(prompt, controller.signal)) {
        if (controller.signal.aborted) break;
        if (this.firstTokenMs === null) this.firstTokenMs = performance.now() - began;
        this.output += chunk;
        this.chunks += 1;
      }
      if (controller.signal.aborted) {
        this.status = "cancelled";
      } else {
        this.status = "done";
      }
    } catch (cause) {
      if (controller.signal.aborted) {
        this.status = "cancelled";
      } else {
        this.status = "failed";
        this.error = cause instanceof Error ? cause.message : String(cause);
      }
    } finally {
      this.elapsedMs = performance.now() - began;
      if (this.#controller === controller) this.#controller = undefined;
    }
  }

  /** Stops the stream. The partial output stays visible. */
  cancel(): void {
    this.#controller?.abort();
  }

  /** Runs the last prompt again. */
  retry(): Promise<void> {
    return this.start(this.#prompt);
  }
}
