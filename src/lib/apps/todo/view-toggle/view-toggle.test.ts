import type { ComponentProps } from "svelte";
import { afterEach, describe, expect, it } from "vitest";
import { flushSync, mount, tick, unmount } from "svelte";
import ViewToggleHarness from "./view-toggle-harness.svelte";

describe("ViewToggle", () => {
  let target: HTMLElement | undefined;
  let instance: ReturnType<typeof mount> | undefined;

  const render = (
    props: ComponentProps<typeof ViewToggleHarness> = {}
  ): HTMLElement => {
    target = document.createElement("div");
    document.body.appendChild(target);
    instance = mount(ViewToggleHarness, { target, props });
    flushSync();
    return target;
  };

  afterEach(async () => {
    if (instance) await unmount(instance);
    instance = undefined;
    target?.remove();
    target = undefined;
    delete document.body.dataset.view;
    document.body.innerHTML = "";
  });

  it("renders a labelled radio group with list selected by default", () => {
    const root = render();
    const group = root.querySelector("[role='radiogroup']") as HTMLElement;
    expect(group.getAttribute("aria-label")).toBe("Layout");
    const list = root.querySelector("[data-view='list']") as HTMLElement;
    expect(list.getAttribute("aria-checked")).toBe("true");
    expect(
      root.querySelector("[data-view='grid']")?.getAttribute("aria-checked")
    ).toBe("false");
  });

  it("selects the clicked view and reports it through onchange", async () => {
    const root = render({ value: "list" });
    (root.querySelector("[data-view='grid']") as HTMLElement).click();
    await tick();
    flushSync();
    expect(document.body.dataset.view).toBe("grid");
    expect(
      root.querySelector("[data-view='grid']")?.getAttribute("aria-checked")
    ).toBe("true");
  });
});
