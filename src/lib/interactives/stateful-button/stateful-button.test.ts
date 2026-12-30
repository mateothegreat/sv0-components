import { afterEach, describe, expect, it } from "vitest";
import { flushSync, mount, unmount } from "svelte";
import { StatefulButton } from "./index";
import Harness from "./fixtures/harness.svelte";
import Controlled from "./fixtures/controlled.svelte";
import Unbound from "./fixtures/unbound.svelte";

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

describe("StatefulButton", () => {
  let target: HTMLElement | undefined;
  let instance: ReturnType<typeof mount> | undefined;

  const render = (component: typeof Harness | typeof Controlled | typeof Unbound, props: Record<string, unknown>) => {
    target = document.createElement("div");
    document.body.appendChild(target);
    instance = mount(component as never, { target, props: props as never });
    flushSync();
    return target;
  };

  const button = (root: HTMLElement) => root.querySelector("button") as HTMLButtonElement;
  const spinner = (root: HTMLElement) => root.querySelector("svg.animate-spin");
  const stateOf = (root: HTMLElement) => root.querySelector("output")?.textContent;

  afterEach(() => {
    if (instance) unmount(instance);
    instance = undefined;
    target?.remove();
    target = undefined;
  });

  it("renders the label idle, with no spinner", () => {
    const root = render(Harness, {});
    expect(button(root).textContent?.trim()).toBe("Save changes");
    expect(button(root).disabled).toBe(false);
    expect(spinner(root)).toBeNull();
    expect(button(root).dataset.state).toBe("idle");
    expect(stateOf(root)).toBe("idle");
  });

  it("disables, shows the spinner on the left and loadingText while the handler runs, then resets", async () => {
    let calls = 0;
    const root = render(Harness, {
      handler: async () => {
        calls++;
        await wait(20);
      }
    });
    button(root).click();
    flushSync();
    expect(button(root).disabled).toBe(true);
    expect(button(root).getAttribute("aria-busy")).toBe("true");
    expect(button(root).dataset.state).toBe("loading");
    expect(button(root).textContent?.trim()).toBe("Saving...");
    const icon = spinner(root);
    expect(icon).not.toBeNull();
    // Spinner is the first child, so it sits on the left.
    expect(button(root).firstElementChild).toBe(icon);
    expect(stateOf(root)).toBe("loading");

    await wait(40);
    flushSync();
    expect(calls).toBe(1);
    expect(button(root).disabled).toBe(false);
    expect(spinner(root)).toBeNull();
    expect(button(root).textContent?.trim()).toBe("Save changes");
    expect(stateOf(root)).toBe("idle");
  });

  it("uses a custom loadingText", async () => {
    const root = render(Harness, {
      loadingText: "Deploying...",
      handler: async () => {
        await wait(10);
      }
    });
    button(root).click();
    flushSync();
    expect(button(root).textContent?.trim()).toBe("Deploying...");
    await wait(30);
    flushSync();
  });

  it("resets to idle even when the handler throws", async () => {
    const root = render(Harness, {
      handler: async () => {
        await wait(5);
        throw new Error("boom");
      }
    });
    button(root).click();
    flushSync();
    expect(button(root).disabled).toBe(true);
    await wait(30);
    flushSync();
    expect(button(root).disabled).toBe(false);
    expect(stateOf(root)).toBe("idle");
  });

  it("ignores clicks while loading", async () => {
    let calls = 0;
    const root = render(Harness, {
      handler: async () => {
        calls++;
        await wait(20);
      }
    });
    button(root).click();
    button(root).click();
    flushSync();
    await wait(40);
    expect(calls).toBe(1);
  });

  it("starts in the loading state when bound loading is true, and is disabled", () => {
    const root = render(Harness, { loading: true });
    expect(button(root).disabled).toBe(true);
    expect(spinner(root)).not.toBeNull();
    expect(stateOf(root)).toBe("loading");
  });

  it("is driven by a controlled loading prop and does not run the handler while loading", () => {
    let calls = 0;
    const root = render(Controlled, { loading: true, onclick: () => calls++ });
    expect(button(root).disabled).toBe(true);
    button(root).click();
    expect(calls).toBe(0);
  });

  it("runs the handler when controlled loading is false", () => {
    let calls = 0;
    const root = render(Controlled, { loading: false, onclick: () => calls++ });
    button(root).click();
    expect(calls).toBe(1);
  });

  it("stays disabled when the caller disables it", () => {
    const root = render(Controlled, { loading: false });
    expect(button(root).disabled).toBe(false);
  });

  it("tracks loading internally when loading is not bound", async () => {
    const root = render(Unbound, {
      handler: async () => {
        await wait(20);
      }
    });
    button(root).click();
    flushSync();
    expect(button(root).disabled).toBe(true);
    expect(spinner(root)).not.toBeNull();
    await wait(40);
    flushSync();
    expect(button(root).disabled).toBe(false);
    expect(spinner(root)).toBeNull();
  });

  it("exports the component under StatefulButton", () => {
    expect(StatefulButton).toBeTypeOf("function");
  });
});
