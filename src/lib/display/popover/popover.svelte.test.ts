import { flushSync, mount, unmount } from "svelte";
import { afterEach, describe, expect, it, vi } from "vitest";
import Harness from "./popover-harness.svelte";

describe("Display Popover", () => {
  let component: ReturnType<typeof mount> | undefined;

  const render = async (props: { open?: boolean; onOpen?: () => void; onClose?: () => void } = {}) => {
    component = mount(Harness, { target: document.body, props });
    await settle();
  };

  const find = (id: string) => document.body.querySelector<HTMLElement>(`[data-testid="${id}"]`);

  // Open and close run Svelte transitions, so wait for them to finish before asserting.
  const settle = async () => {
    flushSync();
    await Promise.all(document.getAnimations().map((a) => a.finished.catch(() => undefined)));
    // Svelte removes the node in a task after `finished` resolves.
    await new Promise((resolve) => setTimeout(resolve, 0));
    flushSync();
  };

  const click = async (id: string) => {
    find(id)?.click();
    await settle();
  };

  const triggerButton = () => document.body.querySelector<HTMLElement>("button[aria-haspopup]");

  afterEach(async () => {
    if (component) await unmount(component);
    component = undefined;
    document.body.innerHTML = "";
  });

  it("opens the content when the trigger is clicked", async () => {
    await render();
    expect(find("content")).toBeNull();
    await click("trigger");
    expect(find("content")).not.toBeNull();
    expect(triggerButton()?.getAttribute("aria-expanded")).toBe("true");
  });

  it("closes when the trigger is clicked again", async () => {
    await render();
    await click("trigger");
    await click("trigger");
    // The outro transition removes the content after it finishes.
    await vi.waitFor(() => expect(find("content")).toBeNull());
    expect(triggerButton()?.getAttribute("aria-expanded")).toBe("false");
  });

  it("closes on a click outside the content and trigger", async () => {
    await render();
    await click("trigger");
    await click("outside");
    await vi.waitFor(() => expect(find("content")).toBeNull());
  });

  it("stays open when clicking inside the content", async () => {
    await render();
    await click("trigger");
    await click("content");
    expect(find("content")).not.toBeNull();
  });

  it("positions the content with the popover attachment", async () => {
    await render();
    await click("trigger");
    const dialog = document.body.querySelector<HTMLElement>("[role='dialog']");
    expect(dialog).not.toBeNull();
    expect(["absolute", "fixed"]).toContain(dialog?.style.position);
  });

  it("renders the content through a portal by default", async () => {
    await render();
    await click("trigger");
    const dialog = document.body.querySelector<HTMLElement>("[role='dialog']");
    expect(dialog?.parentElement?.closest("[data-testid]")).toBeNull();
    expect(dialog?.isConnected).toBe(true);
  });

  it("calls onOpen and onClose on state changes", async () => {
    const events: string[] = [];
    await render({ onOpen: () => events.push("open"), onClose: () => events.push("close") });
    await click("trigger");
    await click("outside");
    expect(events).toEqual(["open", "close"]);
  });
});
