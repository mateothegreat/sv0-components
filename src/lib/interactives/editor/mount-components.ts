import { mount, unmount, type Component } from "svelte";

/** A component the preview can mount. Its props come from the placeholder's attributes. */
export type PreviewComponent = {
  id: string;
  component: Component<Record<string, string>>;
};

/** Mounted instances, keyed by their wrapper element, so a re-render can unmount them. */
const instances = new WeakMap<HTMLElement, ReturnType<typeof mount>>();

/** `data-code` becomes `dataCode`, the prop name a Svelte component receives. */
const toPropName = (attribute: string): string =>
  attribute
    .split("-")
    .map((part, i) => (i === 0 ? part : part.charAt(0).toUpperCase() + part.slice(1)))
    .join("");

/**
 * Replaces each `data-component` placeholder in the preview with its mounted component. Runs after
 * every render, and first unmounts the components from the previous render. This does what Carta's
 * `initializeComponents` does for blocks without children, and it avoids that module's server-only
 * imports in the browser.
 */
export const mountComponents = (components: PreviewComponent[], renderer: HTMLElement): void => {
  for (const wrapper of renderer.querySelectorAll<HTMLElement>("[data-mounted-component]")) {
    const instance = instances.get(wrapper);
    if (instance) void unmount(instance);
    wrapper.remove();
  }

  for (const placeholder of renderer.querySelectorAll("[data-component]")) {
    const id = placeholder.getAttribute("data-component");
    const found = components.find((candidate) => candidate.id === id);
    if (!found) continue;

    const props: Record<string, string> = {};
    for (const attribute of Array.from(placeholder.attributes)) {
      if (attribute.name === "data-component") continue;
      props[toPropName(attribute.name)] = attribute.value;
    }

    const wrapper = document.createElement("div");
    wrapper.setAttribute("data-mounted-component", id ?? "");
    wrapper.style.display = "contents";
    placeholder.replaceWith(wrapper);
    instances.set(wrapper, mount(found.component, { target: wrapper, props }));
  }
};
