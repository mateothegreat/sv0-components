import { afterEach, describe, expect, it } from "vitest";
import { flushSync, mount, unmount } from "svelte";
import Editor from "./root.svelte";

describe("Editor component", () => {
  let target: HTMLElement | undefined;
  let instance: ReturnType<typeof mount> | undefined;

  afterEach(() => {
    if (instance) unmount(instance);
    instance = undefined;
    target?.remove();
    target = undefined;
  });

  it("mounts the editor inside a labelled wrapper with the given class", () => {
    target = document.createElement("div");
    document.body.appendChild(target);
    instance = mount(Editor, { target, props: { value: "# Hi", class: "my-editor" } as never });
    flushSync();
    const wrapper = target.querySelector("[data-slot='editor']") as HTMLElement;
    expect(wrapper).not.toBeNull();
    expect(wrapper.className).toContain("my-editor");
    expect(wrapper.className).toContain("editor-root");
  });
});
