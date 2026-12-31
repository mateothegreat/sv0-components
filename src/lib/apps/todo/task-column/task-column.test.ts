import type { ComponentProps } from "svelte";
import { afterEach, describe, expect, it } from "vitest";
import { flushSync, mount, tick, unmount } from "svelte";
import TaskColumnHarness from "./task-column-harness.svelte";

describe("TaskColumn", () => {
  let target: HTMLElement | undefined;
  let instance: ReturnType<typeof mount> | undefined;

  const render = (
    props: ComponentProps<typeof TaskColumnHarness> = {}
  ): HTMLElement => {
    target = document.createElement("div");
    document.body.appendChild(target);
    instance = mount(TaskColumnHarness, { target, props });
    flushSync();
    return target;
  };

  afterEach(async () => {
    if (instance) await unmount(instance);
    instance = undefined;
    target?.remove();
    target = undefined;
    delete document.body.dataset.log;
    document.body.innerHTML = "";
  });

  it("renders the label, the completed/total count and only its own tasks", () => {
    const root = render({ status: "todo" });
    const column = root.querySelector(
      "[data-slot='task-column']"
    ) as HTMLElement;
    expect(column.querySelector("h3")?.textContent).toBe("To Do");
    expect(
      root.querySelector("[data-slot='task-column-count']")?.textContent?.trim()
    ).toBe("1/2");
    const titles = Array.from(
      root.querySelectorAll("[data-slot='task-title']")
    ).map((el) => el.textContent?.trim());
    expect(titles).toEqual(["Write tests", "Review PRs"]);
  });

  it("shows an empty message when the column has no tasks", () => {
    const root = render({ status: "in-progress" });
    expect(root.textContent).toContain("No tasks here yet.");
    expect(
      root.querySelector("[data-slot='task-column-count']")?.textContent?.trim()
    ).toBe("0/0");
  });

  it("collapses and expands the body", async () => {
    const root = render({ status: "todo" });
    const toggle = root.querySelector(
      "button[aria-expanded]"
    ) as HTMLButtonElement;
    toggle.click();
    await tick();
    expect(root.querySelector("[data-slot='task-column-list']")).toBeNull();
    expect(toggle.getAttribute("aria-expanded")).toBe("false");
    toggle.click();
    await tick();
    expect(root.querySelector("[data-slot='task-column-list']")).not.toBeNull();
  });

  it("opens the composer from the add footer and submits into its status", async () => {
    const root = render({ status: "in-progress" });
    const add = root.querySelector(
      "[data-slot='task-column-add']"
    ) as HTMLButtonElement;
    add.click();
    await tick();
    const input = root.querySelector(
      "[data-slot='add-task-input']"
    ) as HTMLInputElement;
    input.value = "Fresh task";
    input.dispatchEvent(new Event("input", { bubbles: true }));
    input.dispatchEvent(
      new KeyboardEvent("keydown", { key: "Enter", bubbles: true })
    );
    await tick();
    expect(document.body.dataset.log).toContain(
      "add:Fresh task:medium:in-progress"
    );
  });

  it("opens the composer from the header plus button and closes it on Escape", async () => {
    const root = render({ status: "todo" });
    const plus = root.querySelector(
      "button[aria-label='Add task to To Do']"
    ) as HTMLButtonElement;
    plus.click();
    await tick();
    expect(root.querySelector("[data-slot='add-task']")).not.toBeNull();
    const input = root.querySelector(
      "[data-slot='add-task-input']"
    ) as HTMLInputElement;
    input.dispatchEvent(
      new KeyboardEvent("keydown", { key: "Escape", bubbles: true })
    );
    await tick();
    expect(root.querySelector("[data-slot='add-task']")).toBeNull();
    expect(root.querySelector("[data-slot='task-column-add']")).not.toBeNull();
  });
});
