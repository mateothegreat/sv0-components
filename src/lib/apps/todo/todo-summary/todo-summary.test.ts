import type { ComponentProps } from "svelte";
import { afterEach, describe, expect, it } from "vitest";
import { flushSync, mount, unmount } from "svelte";
import TodoSummaryHarness from "./todo-summary-harness.svelte";

describe("TodoSummary", () => {
  let target: HTMLElement | undefined;
  let instance: ReturnType<typeof mount> | undefined;

  const render = (
    props: ComponentProps<typeof TodoSummaryHarness> = {}
  ): HTMLElement => {
    target = document.createElement("div");
    document.body.appendChild(target);
    instance = mount(TodoSummaryHarness, { target, props });
    flushSync();
    return target;
  };

  afterEach(async () => {
    if (instance) await unmount(instance);
    instance = undefined;
    target?.remove();
    target = undefined;
    document.body.innerHTML = "";
  });

  it("shows the title, completed count and percent", () => {
    const root = render({ completed: 3, total: 8, percent: 38 });
    expect(root.querySelector("h2")?.textContent).toBe("My Tasks");
    expect(
      root
        .querySelector("[data-slot='todo-summary-count']")
        ?.textContent?.trim()
    ).toBe("3 of 8 completed");
    expect(
      root
        .querySelector("[data-slot='todo-summary-percent']")
        ?.textContent?.trim()
    ).toBe("38%");
  });

  it("uses a custom title", () => {
    const root = render({
      title: "Sprint",
      completed: 0,
      total: 0,
      percent: 0
    });
    expect(root.querySelector("h2")?.textContent).toBe("Sprint");
  });

  it("renders the progress bar with the percent as its value", () => {
    const root = render({ completed: 1, total: 2, percent: 50 });
    const bar = root.querySelector("[role='progressbar']") as HTMLElement;
    expect(bar.getAttribute("aria-valuenow")).toBe("50");
  });

  it("renders the layout toggle", () => {
    const root = render({ completed: 0, total: 0, percent: 0 });
    expect(root.querySelector("[data-slot='view-toggle']")).not.toBeNull();
  });
});
