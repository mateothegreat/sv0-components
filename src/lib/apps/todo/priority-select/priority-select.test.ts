import type { ComponentProps } from "svelte";
import { afterEach, describe, expect, it } from "vitest";
import { flushSync, mount, tick, unmount } from "svelte";
import PrioritySelectHarness from "./priority-select-harness.svelte";

describe("PrioritySelect", () => {
  let target: HTMLElement | undefined;
  let instance: ReturnType<typeof mount> | undefined;

  const render = (
    props: ComponentProps<typeof PrioritySelectHarness> = {}
  ): HTMLElement => {
    target = document.createElement("div");
    document.body.appendChild(target);
    instance = mount(PrioritySelectHarness, { target, props });
    flushSync();
    return target;
  };

  const openMenu = async (root: HTMLElement): Promise<void> => {
    const trigger = root.querySelector(
      "[data-slot='priority-select-trigger']"
    ) as HTMLElement;
    trigger.focus();
    trigger.dispatchEvent(
      new KeyboardEvent("keydown", { key: "Enter", bubbles: true })
    );
    await tick();
    flushSync();
  };

  afterEach(async () => {
    if (instance) await unmount(instance);
    instance = undefined;
    target?.remove();
    target = undefined;
    delete document.body.dataset.picked;
    document.body.innerHTML = "";
  });

  it("shows the current priority on the trigger", () => {
    const root = render({ value: "high" });
    const trigger = root.querySelector(
      "[data-slot='priority-select-trigger']"
    ) as HTMLElement;
    expect(trigger.getAttribute("aria-label")).toBe("Priority: High");
    expect(trigger.textContent?.trim()).toBe("High");
  });

  it("opens the menu, lists every priority and marks the current one", async () => {
    const root = render({ value: "medium" });
    await openMenu(root);
    const items = Array.from(
      document.querySelectorAll("[data-slot='priority-select-item']")
    );
    expect(items.map((item) => item.textContent?.trim())).toEqual([
      "High",
      "Medium",
      "Low"
    ]);
    const checked = items.filter(
      (item) => item.getAttribute("data-state") === "checked"
    );
    expect(checked.map((item) => item.textContent?.trim())).toEqual(["Medium"]);
  });

  it("reports the picked priority through onchange and updates the trigger", async () => {
    const root = render({ value: "medium" });
    await openMenu(root);
    const low = Array.from(
      document.querySelectorAll("[data-slot='priority-select-item']")
    ).find((item) => item.textContent?.trim() === "Low") as HTMLElement;
    low.click();
    await tick();
    flushSync();
    expect(document.body.dataset.picked).toBe("low");
    const trigger = root.querySelector(
      "[data-slot='priority-select-trigger']"
    ) as HTMLElement;
    expect(trigger.textContent?.trim()).toBe("Low");
  });
});
