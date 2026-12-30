import { getContext, setContext } from "svelte";
import type { WizardState } from "./state.svelte";

const WIZARD_KEY = Symbol("wizard");

/** Provide the wizard state to descendants. Called by `Root`. */
export const setWizard = (state: WizardState): WizardState => setContext(WIZARD_KEY, state);

/**
 * Read the shared wizard state from a step component or any descendant of `Wizard.Root`.
 * Throws when called outside a wizard.
 */
export const useWizard = (): WizardState => {
  const state = getContext<WizardState | undefined>(WIZARD_KEY);
  if (!state) throw new Error("useWizard() must be used inside <Wizard.Root>.");
  return state;
};
