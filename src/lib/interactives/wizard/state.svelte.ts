import type { WizardOptions, WizardStep, WizardValidation } from "./types";

/**
 * Shared wizard state.
 *
 * Steps are reachable when they are completed or are the next step after the last completed one.
 * That lets the user go back to any finished step and forward again, but never skip ahead.
 */
export class WizardState {
  /** Ordered steps. */
  readonly steps: WizardStep[];

  /** Index of the step currently shown. */
  index = $state(0);

  /** Ids of steps that validated successfully. */
  completed = $state<string[]>([]);

  /** Last validation error for the current step, if any. */
  error = $state<string | null>(null);

  /** True while a validate or onComplete call is running. */
  busy = $state(false);

  #onComplete?: WizardOptions["onComplete"];

  constructor(steps: WizardStep[], options: WizardOptions = {}) {
    this.steps = steps;
    this.#onComplete = options.onComplete;
  }

  /** The step currently shown. */
  get current(): WizardStep {
    return this.steps[this.index];
  }

  get isFirst(): boolean {
    return this.index === 0;
  }

  get isLast(): boolean {
    return this.index === this.steps.length - 1;
  }

  /** Index of the first step not yet completed. Equals `steps.length` when all are done. */
  get firstIncomplete(): number {
    const i = this.steps.findIndex((s) => !this.completed.includes(s.id));
    return i === -1 ? this.steps.length : i;
  }

  /** Whether the user can move back. */
  get canGoBack(): boolean {
    return !this.isFirst && !this.busy;
  }

  /** Whether the next step is already reachable, so forward needs no validation. */
  get canGoForward(): boolean {
    return !this.busy && this.index + 1 < this.steps.length && this.index + 1 <= this.firstIncomplete;
  }

  /** Whether a step at `i` is reachable by navigation. */
  isReachable(i: number): boolean {
    return i >= 0 && i < this.steps.length && i <= this.firstIncomplete && !this.busy;
  }

  /** Whether the step at `i` has validated successfully. */
  isComplete(i: number): boolean {
    const step = this.steps[i];
    return step !== undefined && this.completed.includes(step.id);
  }

  /**
   * Validate the current step and advance. On the last step, runs `onComplete`.
   * @returns `true` when the step passed.
   */
  async next(): Promise<boolean> {
    if (this.busy) return false;
    this.busy = true;
    try {
      const result: WizardValidation = (await this.current.validate?.()) ?? true;
      if (result !== true) {
        this.error = result;
        return false;
      }
      this.error = null;
      if (!this.completed.includes(this.current.id)) {
        this.completed = [...this.completed, this.current.id];
      }
      if (this.isLast) {
        await this.#onComplete?.();
      } else {
        this.index += 1;
      }
      return true;
    } finally {
      this.busy = false;
    }
  }

  /** Move to the previous step. */
  back(): void {
    if (!this.canGoBack) return;
    this.error = null;
    this.index -= 1;
  }

  /** Jump to a reachable step. */
  goTo(i: number): void {
    if (i === this.index || !this.isReachable(i)) return;
    this.error = null;
    this.index = i;
  }

  /** Move forward to the next step only if it is already reachable without validating. */
  forward(): void {
    if (!this.canGoForward) return;
    this.error = null;
    this.index += 1;
  }
}
