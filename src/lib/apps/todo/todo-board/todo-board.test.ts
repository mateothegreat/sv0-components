import type { ComponentProps } from "svelte";
import { afterEach, describe, expect, it } from "vitest";
import { flushSync, mount, tick, unmount } from "svelte";
import TodoBoardHarness from "./todo-board-harness.svelte";

describe("TodoBoard", () => {
  let target: HTMLElement | undefined;
  let instance: ReturnType<typeof mount> | undefined;

  const render = (
    props: ComponentProps<typeof TodoBoardHarness> = {}
  ): HTMLElement => {
    target = document.createElement("div");
    document.body.appendChild(target);
    instance = mount(TodoBoardHarness, { target, props });
    flushSync();
    return target;
  };

  const summaryCount = (root: HTMLElement) =>
    root.querySelector("[data-slot='todo-summary-count']")?.textContent?.trim();

  afterEach(async () => {
    if (instance) await unmount(instance);
    instance = undefined;
    target?.remove();
    target = undefined;
    delete document.body.dataset.log;
    document.body.innerHTML = "";
  });

  it("renders one column per status with the tasks in the right column", () => {
    const root = render();
    const columns = Array.from(
      root.querySelectorAll("[data-slot='task-column']")
    );
    expect(
      columns.map((column) => column.querySelector("h3")?.textContent)
    ).toEqual(["To Do", "In Progress", "Done"]);
    const todoTitles = Array.from(
      columns[0].querySelectorAll("[data-slot='task-title']")
    ).map((el) => el.textContent?.trim());
    expect(todoTitles).toEqual([
      "Write unit tests",
      "Design mockups",
      "Update deps"
    ]);
    expect(summaryCount(root)).toBe("1 of 4 completed");
  });

  it("toggles completion and updates the summary and the tasks binding", async () => {
    const root = render();
    const checkbox = root.querySelector("[role='checkbox']") as HTMLElement;
    checkbox.click();
    await tick();
    flushSync();
    expect(summaryCount(root)).toBe("2 of 4 completed");
    expect(document.body.dataset.log).toContain("change:4");
    expect(
      root
        .querySelector("[data-slot='todo-summary-percent']")
        ?.textContent?.trim()
    ).toBe("50%");
  });

  it("adds a task to the column whose composer submitted it", async () => {
    const root = render();
    const columns = root.querySelectorAll("[data-slot='task-column']");
    const inProgress = columns[1] as HTMLElement;
    (
      inProgress.querySelector(
        "[data-slot='task-column-add']"
      ) as HTMLButtonElement
    ).click();
    await tick();
    const input = inProgress.querySelector(
      "[data-slot='add-task-input']"
    ) as HTMLInputElement;
    input.value = "Wire up API";
    input.dispatchEvent(new Event("input", { bubbles: true }));
    input.dispatchEvent(
      new KeyboardEvent("keydown", { key: "Enter", bubbles: true })
    );
    await tick();
    flushSync();
    expect(summaryCount(root)).toBe("1 of 5 completed");
    const titles = Array.from(
      inProgress.querySelectorAll("[data-slot='task-title']")
    ).map((el) => el.textContent?.trim());
    expect(titles).toContain("Wire up API");
  });

  it("changes a task priority from its picker", async () => {
    const root = render();
    const trigger = root.querySelector(
      "[data-slot='priority-select-trigger']"
    ) as HTMLElement;
    trigger.focus();
    trigger.dispatchEvent(
      new KeyboardEvent("keydown", { key: "Enter", bubbles: true })
    );
    await tick();
    flushSync();
    const low = Array.from(
      document.querySelectorAll("[data-slot='priority-select-item']")
    ).find((item) => item.textContent?.trim() === "Low") as HTMLElement;
    low.click();
    await tick();
    flushSync();
    expect(trigger.textContent?.trim()).toBe("Low");
  });

  it("switches between list and grid layouts", async () => {
    const root = render();
    const columns = root.querySelector(
      "[data-slot='todo-board-columns']"
    ) as HTMLElement;
    expect(columns.dataset.view).toBe("list");
    expect(columns.className).toContain("max-w-3xl");
    (root.querySelector("[data-view='grid']") as HTMLElement).click();
    await tick();
    flushSync();
    expect(columns.dataset.view).toBe("grid");
    expect(columns.className).toContain("md:grid-cols-3");
  });
});
