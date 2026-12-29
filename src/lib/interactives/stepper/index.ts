import type { Component, Snippet } from "svelte";
import Root from "./root.svelte";
import Content from "./stepper-content.svelte";
import Controls from "./stepper-controls.svelte";
import Indicators from "./stepper-indicators.svelte";
import Navigation from "./stepper-navigation.svelte";
import type { StepperProps } from "./types";

export type * from "./types";

export const Stepper: {
  Root: Component<StepperProps & { children?: Snippet }>;
  Navigation: typeof Navigation;
  Content: typeof Content;
  Controls: typeof Controls;
  Indicators: typeof Indicators;
} = {
  Root,
  Navigation,
  Content,
  Controls,
  Indicators
};
