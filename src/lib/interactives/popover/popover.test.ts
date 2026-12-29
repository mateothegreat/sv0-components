import { flushSync, mount, unmount } from "svelte";
import { afterEach, describe, expect, it } from "vitest";
import Harness from "./popover-harness.svelte";

describe("Popover", () => {
  let component: ReturnType<typeof mount> | undefined;

  const render = (
    props: { open?: boolean; onOpen?: () => void; onClose?: () => void } = {}
  ) => {
    component = mount(Harness, { target: document.body, props });
    flushSync();
  };

  const find = (id: string) =>
    document.body.querySelector<HTMLElement>(`[data-testid="${id}"]`);

  const click = (id: string) => {
    find(id)?.click();
    flushSync();
  };

  const expanded = () =>
    document.body
      .querySelector("[aria-haspopup]")
      ?.getAttribute("aria-expanded");

  afterEach(async () => {
    if (component) await unmount(component);
    component = undefined;
    document.body.innerHTML = "";
  });

  it("opens when the trigger is clicked", () => {
    render();
    expect(find("content")).toBeNull();

    click("trigger");

    expect(expanded()).toBe("true");
    expect(find("content")).not.toBeNull();
  });

  it("closes on a second trigger click without reopening", () => {
    let opens = 0;
    render({ onOpen: () => opens++ });

    click("trigger");
    click("trigger");

    expect(expanded()).toBe("false");
    expect(opens).toBe(1);
  });

  it("closes on an outside click", () => {
    render({ open: true });
    expect(expanded()).toBe("true");

    click("outside");

    expect(expanded()).toBe("false");
  });
});
