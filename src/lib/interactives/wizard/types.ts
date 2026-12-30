import type { Component } from "svelte";

/** Result of a step validation: `true` to continue, or an error message to stay on the step. */
export type WizardValidation = true | string;

/**
 * A single wizard step. Each step renders its own `component`; the component reads and
 * updates shared wizard state through `useWizard()`.
 */
export type WizardStep = {
  /** Stable unique id. Used to track which steps are completed. */
  id: string;
  /** Heading shown in the navigation. */
  title: string;
  /** Optional helper text shown under the title. */
  description?: string;
  /** Runs when the user presses Next/Finish. May be async (e.g. server check). */
  validate?: () => WizardValidation | Promise<WizardValidation>;
  /** Component rendered for this step. */
  component: Component<Record<string, never>>;
};

/** Options for a wizard instance. */
export type WizardOptions = {
  /** Called once the last step validates. */
  onComplete?: () => void | Promise<void>;
};
