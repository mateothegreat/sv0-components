import type { ComponentProps } from "svelte";
import { afterEach, describe, expect, it } from "vitest";
import { flushSync, mount, tick, unmount } from "svelte";
import TaskItemHarness from "./task-item-harness.svelte";

describe("TaskItem", () => {
  let target: HTMLElement | undefined;
  let instance: ReturnType<typeof mount> | undefined;

  const render = (
    props: ComponentProps<typeof TaskItemHarness> = {}
  ): HTMLElement => {
    target = document.createElement("div");
    document.body.appendChild(target);
    instance = mount(TaskItemHarness, { target, props });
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

  it("renders the title, an open checkbox and the priority", () => {
    const root = render({
      title: "Update deps",
      priority: "low",
      completed: false
    });
    const item = root.querySelector("[data-slot='task-item']") as HTMLElement;
    expect(item.dataset.completed).toBe("false");
    expect(
      root.querySelector("[data-slot='task-title']")?.textContent?.trim()
    ).toBe("Update deps");
    expect(
      root.querySelector("[data-slot='task-title']")?.className
    ).not.toContain("line-through");
    expect(
      root
        .querySelector("[data-slot='priority-select-trigger']")
        ?.textContent?.trim()
    ).toBe("Low");
  });

  it("strikes the title through when completed", () => {
    const root = render({
      title: "Done thing",
      priority: "high",
      completed: true
    });
    const title = root.querySelector("[data-slot='task-title']") as HTMLElement;
    expect(title.className).toContain("line-through");
    expect(
      (root.querySelector("[data-slot='task-item']") as HTMLElement).dataset
        .completed
    ).toBe("true");
  });

  it("calls ontoggle with the task id when the checkbox is clicked", async () => {
    const root = render({
      title: "A",
      priority: "medium",
      completed: false,
      id: "t1"
    });
    const checkbox = root.querySelector("[role='checkbox']") as HTMLElement;
    checkbox.click();
    await tick();
    expect(document.body.dataset.log).toContain("toggle:t1");
  });

  it("calls onpriority with the task id and the picked priority", async () => {
    const root = render({
      title: "A",
      priority: "medium",
      completed: false,
      id: "t2"
    });
    const trigger = root.querySelector(
      "[data-slot='priority-select-trigger']"
    ) as HTMLElement;
    trigger.focus();
    trigger.dispatchEvent(
      new KeyboardEvent("keydown", { key: "Enter", bubbles: true })
    );
    await tick();
    flushSync();
    const high = Array.from(
      document.querySelectorAll("[data-slot='priority-select-item']")
    ).find((item) => item.textContent?.trim() === "High") as HTMLElement;
    high.click();
    await tick();
    expect(document.body.dataset.log).toContain("priority:t2:high");
  });
});
