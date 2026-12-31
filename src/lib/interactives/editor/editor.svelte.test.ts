import { afterEach, describe, expect, it, vi } from "vitest";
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

  it("renders fenced code in the preview with the styled code block", async () => {
    target = document.createElement("div");
    document.body.appendChild(target);
    instance = mount(Editor, {
      target,
      props: { value: "```ts\nconst a = 1;\n```", mode: "split" } as never
    });
    flushSync();

    // Carta renders the preview after a debounce, then the component plugin mounts the block.
    await vi.waitFor(() => expect(target?.querySelector("[data-slot='code-block']")).not.toBeNull(), {
      timeout: 3000
    });
    const block = target?.querySelector("[data-slot='code-block']");
    expect(block?.querySelector("[data-slot='code-block-language']")?.textContent?.trim()).toBe("typescript");
    expect(block?.textContent).toContain("const a = 1;");
    expect(target?.querySelector("pre.shiki")).not.toBeNull();
  });

  it("inserts two spaces when Tab is pressed in the write pane", async () => {
    target = document.createElement("div");
    document.body.appendChild(target);
    instance = mount(Editor, { target, props: { value: "start", mode: "tabs" } as never });
    flushSync();

    const field = target.querySelector("textarea") as HTMLTextAreaElement;
    expect(field).not.toBeNull();
    field.focus();
    field.setSelectionRange(field.value.length, field.value.length);
    field.dispatchEvent(new KeyboardEvent("keydown", { key: "Tab", bubbles: true, cancelable: true }));
    flushSync();

    expect(field.value).toBe("start  ");
  });

  it("does not insert spaces for Shift+Tab", async () => {
    target = document.createElement("div");
    document.body.appendChild(target);
    instance = mount(Editor, { target, props: { value: "start", mode: "tabs" } as never });
    flushSync();

    const field = target.querySelector("textarea") as HTMLTextAreaElement;
    field.dispatchEvent(new KeyboardEvent("keydown", { key: "Tab", shiftKey: true, bubbles: true, cancelable: true }));
    flushSync();

    expect(field.value).toBe("start");
  });

  it("shows the Write and Preview switcher by default", () => {
    target = document.createElement("div");
    document.body.appendChild(target);
    instance = mount(Editor, { target, props: { value: "# Hi" } as never });
    flushSync();

    const labels = Array.from(target.querySelectorAll("button"))
      .map((button) => button.textContent?.trim())
      .filter((label) => label === "Write" || label === "Preview");
    expect(labels).toEqual(["Write", "Preview"]);
  });
});
