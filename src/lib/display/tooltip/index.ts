import { Tooltip as TooltipPrimitive } from "bits-ui";
import type { Component } from "svelte";
import Content from "./tooltip-content.svelte";
import Trigger from "./tooltip-trigger.svelte";

const Root = TooltipPrimitive.Root;
const Provider = TooltipPrimitive.Provider;
const Portal = TooltipPrimitive.Portal;

export const Tooltip: {
  Root: Component<TooltipPrimitive.RootProps>;
  Trigger: typeof Trigger;
  Content: typeof Content;
  Provider: Component<TooltipPrimitive.ProviderProps>;
  Portal: Component<TooltipPrimitive.PortalProps>;
} = {
  Root,
  Trigger,
  Content,
  Provider,
  Portal
};
