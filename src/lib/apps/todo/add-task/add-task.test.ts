import type { ComponentProps } from "svelte";
import { afterEach, describe, expect, it } from "vitest";
import { flushSync, mount, tick, unmount } from "svelte";
import AddTaskHarness from "./add-task-harness.svelte";

describe("AddTask", () => {
  let target: HTMLElement | undefined;
  let instance: ReturnType<typeof mount> | undefined;

  const render = (
    props: ComponentProps<typeof AddTaskHarness> = {}
  ): HTMLElement => {
    target = document.createElement("div");
    document.body.appendChild(target);
    instance = mount(AddTaskHarness, { target, props });
    flushSync();
    return target;
  };

  const typeInto = async (input: HTMLInputElement, value: string) => {
    input.value = value;
    input.dispatchEvent(new Event("input", { bubbles: true }));
    await tick();
  };

  afterEach(async () => {
    if (instance) await unmount(instance);
    instance = undefined;
    target?.remove();
    target = undefined;
    delete document.body.dataset.log;
    document.body.innerHTML = "";
  });

  it("disables the confirm button while the title is blank", async () => {
    const root = render();
    const input = root.querySelector(
      "[data-slot='add-task-input']"
    ) as HTMLInputElement;
    const submit = root.querySelector(
      "[data-slot='add-task-submit']"
    ) as HTMLButtonElement;
    expect(submit.disabled).toBe(true);
    await typeInto(input, "   ");
    expect(submit.disabled).toBe(true);
    await typeInto(input, "Ship it");
    expect(submit.disabled).toBe(false);
  });

  it("submits the trimmed title with the default priority and clears the field", async () => {
    const root = render();
    const input = root.querySelector(
      "[data-slot='add-task-input']"
    ) as HTMLInputElement;
    await typeInto(input, "  Ship it  ");
    const submit = root.querySelector(
      "[data-slot='add-task-submit']"
    ) as HTMLButtonElement;
    submit.click();
    await tick();
    expect(document.body.dataset.log).toContain("submit:Ship it:medium");
    expect(input.value).toBe("");
  });

  it("submits on Enter", async () => {
    const root = render({ priority: "low" });
    const input = root.querySelector(
      "[data-slot='add-task-input']"
    ) as HTMLInputElement;
    await typeInto(input, "Enter task");
    input.dispatchEvent(
      new KeyboardEvent("keydown", { key: "Enter", bubbles: true })
    );
    await tick();
    expect(document.body.dataset.log).toContain("submit:Enter task:low");
  });

  it("ignores Enter on a blank title", async () => {
    const root = render();
    const input = root.querySelector(
      "[data-slot='add-task-input']"
    ) as HTMLInputElement;
    input.dispatchEvent(
      new KeyboardEvent("keydown", { key: "Enter", bubbles: true })
    );
    await tick();
    expect(document.body.dataset.log).toBeUndefined();
  });

  it("cancels on Escape", async () => {
    const root = render();
    const input = root.querySelector(
      "[data-slot='add-task-input']"
    ) as HTMLInputElement;
    input.dispatchEvent(
      new KeyboardEvent("keydown", { key: "Escape", bubbles: true })
    );
    await tick();
    expect(document.body.dataset.log).toContain("cancel");
  });
});
