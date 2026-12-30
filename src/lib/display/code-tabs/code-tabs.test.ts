import { afterEach, describe, expect, it } from "vitest";
import { flushSync, mount, unmount } from "svelte";
import { CodeTabsState, nextTabId } from "./state.svelte";
import Harness from "./fixtures/harness.svelte";

const entry = (title: string, code = "x") => ({
  id: nextTabId(),
  title,
  code,
  lang: "text" as const,
  highlight: [] as number[]
});

describe("CodeTabsState", () => {
  it("registers and unregisters tabs in order", () => {
    const state = new CodeTabsState();
    const a = entry("a");
    const b = entry("b");
    state.register(a);
    state.register(b);
    expect(state.entries.map((e) => e.title)).toEqual(["a", "b"]);
    state.unregister(a.id);
    expect(state.entries.map((e) => e.title)).toEqual(["b"]);
  });

  it("gives every id a unique value", () => {
    expect(nextTabId()).not.toBe(nextTabId());
  });
});

describe("CodeTab", () => {
  let target: HTMLElement | undefined;
  let instance: ReturnType<typeof mount> | undefined;

  const render = (props: Record<string, unknown> = {}): HTMLElement => {
    target = document.createElement("div");
    document.body.appendChild(target);
    instance = mount(Harness, { target, props: props as never });
    flushSync();
    return target;
  };

  const tab = (root: HTMLElement, title: string) =>
    Array.from(root.querySelectorAll("[role='tab']")).find((b) => b.textContent?.trim() === title) as
      | HTMLButtonElement
      | undefined;

  const body = (root: HTMLElement) => root.querySelector(".code-tabs-body")?.textContent ?? "";

  afterEach(() => {
    if (instance) unmount(instance);
    instance = undefined;
    target?.remove();
    target = undefined;
  });

  it("renders one tab button per CodeTab.Tab with its title", () => {
    const root = render();
    const titles = Array.from(root.querySelectorAll("[role='tab']")).map((b) => b.textContent?.trim());
    expect(titles).toEqual(["app.jsx", "lib/utils.js"]);
  });

  it("shows the first tab's code by default and marks it selected", () => {
    const root = render();
    expect(body(root)).toContain("const app = 1;");
    expect(tab(root, "app.jsx")?.getAttribute("aria-selected")).toBe("true");
    expect(tab(root, "lib/utils.js")?.getAttribute("aria-selected")).toBe("false");
  });

  it("switches code when another tab is clicked", () => {
    const root = render();
    tab(root, "lib/utils.js")?.click();
    flushSync();
    expect(body(root)).toContain("export const util = 2;");
    expect(body(root)).not.toContain("const app = 1;");
  });

  it("selects the tab whose title matches the value prop", () => {
    const root = render({ value: "lib/utils.js" });
    expect(body(root)).toContain("export const util = 2;");
  });

  it("falls back to the first tab when value matches nothing", () => {
    const root = render({ value: "missing.ts" });
    expect(body(root)).toContain("const app = 1;");
  });

  it("removes a tab that is unmounted", () => {
    const root = render();
    target = root;
    unmount(instance!);
    instance = mount(Harness, { target: root, props: { showSecond: false } as never });
    flushSync();
    const titles = Array.from(root.querySelectorAll("[role='tab']")).map((b) => b.textContent?.trim());
    expect(titles).toEqual(["app.jsx"]);
  });

  it("highlights the requested lines", () => {
    const root = render({ withHighlight: true });
    const lines = root.querySelectorAll(".code-tabs-body .line");
    expect(lines[1]?.classList.contains("highlighted")).toBe(true);
    expect(lines[0]?.classList.contains("highlighted")).toBe(false);
  });

  it("renders a copy button", () => {
    const root = render();
    expect(root.querySelector("[aria-label='Copy code']")).not.toBeNull();
  });

  it("throws when a tab is used outside a root", async () => {
    const host = document.createElement("div");
    document.body.appendChild(host);
    const { default: Orphan } = await import("./fixtures/orphan.svelte");
    expect(() => mount(Orphan, { target: host })).toThrow(/CodeTab.Tab must be used inside/);
    host.remove();
  });
});
