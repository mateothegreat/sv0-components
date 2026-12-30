import Content from "./content.svelte";
import Controls from "./controls.svelte";
import Navigation from "./navigation.svelte";
import Root from "./root.svelte";

export { useWizard } from "./context";
export { WizardState } from "./state.svelte";
export type { WizardOptions, WizardStep, WizardValidation } from "./types";

/** Compound wizard: `Wizard.Root` provides shared state to `Navigation`, `Content` and `Controls`. */
export const Wizard = {
  Root,
  Navigation,
  Content,
  Controls
};
