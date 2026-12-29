import type { Component } from "svelte";
import Content from "./content.svelte";
import Footer from "./footer.svelte";
import Root from "./root.svelte";
import Title from "./title.svelte";
import Trigger from "./trigger.svelte";
import Visibility from "./visibility.svelte";
import type { ShareTriggerProps, ShareVisibilityProps } from "./types";

export const Share: {
  Root: typeof Root;
  Title: typeof Title;
  Content: typeof Content;
  Trigger: Component<ShareTriggerProps>;
  Visibility: Component<ShareVisibilityProps>;
  Footer: typeof Footer;
} = {
  Root,
  Title,
  Content,
  Trigger,
  Visibility,
  Footer
};
