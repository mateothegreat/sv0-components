import { afterEach, describe, expect, it } from "vitest";
import { flushSync, mount, unmount } from "svelte";
import { ExpandableTabs, isSeparator, type ExpandableTabItem } from "./index";
import Harness from "./fixtures/harness.svelte";
import Dot from "./fixtures/dot.svelte";

const tabs: ExpandableTabItem[] = [
  { value: "home", label: "Home", icon: Dot },
  { value: "notifications", label: "Notifications", icon: Dot },
  { type: "separator" },
  { value: "settings", label: "Settings", icon: Dot },
  { value: "security", label: "Security", icon: Dot }
];

describe("isSeparator", () => {
  it("tells separators from tabs", () => {
    expect(isSeparator({ type: "separator" })).toBe(true);
    expect(isSeparator({ value: "a", label: "A", icon: Dot })).toBe(false);
  });
});

describe("ExpandableTabs", () => {
  let target: HTMLElement | undefined;
  let instance: ReturnType<typeof mount> | undefined;

  const render = (props: Record<string, unknown>): HTMLElement => {
    target = document.createElement("div");
    document.body.appendChild(target);
    instance = mount(Harness, { target, props: props as never });
    flushSync();
    return target;
  };

  const tab = (root: HTMLElement, label: string) =>
    root.querySelector(`[role='tab'][aria-label='${label}']`) as HTMLButtonElement;

  const key = (el: HTMLElement, k: string) => {
    el.dispatchEvent(new KeyboardEvent("keydown", { key: k, bubbles: true }));
    flushSync();
  };

  afterEach(() => {
    if (instance) unmount(instance);
    instance = undefined;
    target?.remove();
    target = undefined;
  });

  it("renders every tab and one separator, skipping the separator in the tab list", () => {
    const root = render({ tabs });
    expect(root.querySelectorAll("[role='tab']")).toHaveLength(4);
    expect(root.querySelectorAll("[aria-hidden='true'].w-px")).toHaveLength(1);
  });

  it("selects the first tab by default", () => {
    const root = render({ tabs });
    expect(tab(root, "Home").getAttribute("aria-selected")).toBe("true");
    expect(tab(root, "Notifications").getAttribute("aria-selected")).toBe("false");
    expect(tab(root, "Home").getAttribute("data-state")).toBe("active");
  });

  it("expands the clicked tab and collapses the previous one", () => {
    const root = render({ tabs });
    tab(root, "Notifications").click();
    flushSync();
    expect(tab(root, "Notifications").getAttribute("aria-selected")).toBe("true");
    expect(tab(root, "Home").getAttribute("aria-selected")).toBe("false");
    const labelWrapper = tab(root, "Notifications").querySelector("span.grid") as HTMLElement;
    expect(labelWrapper.style.gridTemplateColumns).toBe("1fr");
    const shrunk = tab(root, "Home").querySelector("span.grid") as HTMLElement;
    expect(shrunk.style.gridTemplateColumns).toBe("0fr");
  });

  it("reports the picked value through onValueChange", () => {
    const picked: string[] = [];
    const root = render({ tabs, onValueChange: (v: string) => picked.push(v) });
    tab(root, "Security").click();
    flushSync();
    expect(picked).toEqual(["security"]);
  });

  it("respects a controlled value prop", () => {
    const root = render({ tabs, value: "settings" });
    expect(tab(root, "Settings").getAttribute("aria-selected")).toBe("true");
  });

  it("falls back to the first tab when the value matches nothing", () => {
    const root = render({ tabs, value: "missing" });
    expect(tab(root, "Home").getAttribute("aria-selected")).toBe("true");
  });

  it("moves selection with the arrow keys and skips the separator", () => {
    const picked: string[] = [];
    const root = render({ tabs, onValueChange: (v: string) => picked.push(v) });
    key(tab(root, "Notifications"), "ArrowRight");
    expect(picked).toEqual(["settings"]);
    expect(tab(root, "Settings").getAttribute("aria-selected")).toBe("true");
    key(tab(root, "Settings"), "ArrowLeft");
    expect(picked).toEqual(["settings", "notifications"]);
  });

  it("wraps around with the arrow keys", () => {
    const root = render({ tabs });
    key(tab(root, "Home"), "ArrowLeft");
    expect(tab(root, "Security").getAttribute("aria-selected")).toBe("true");
    key(tab(root, "Security"), "ArrowRight");
    expect(tab(root, "Home").getAttribute("aria-selected")).toBe("true");
  });

  it("ignores other keys", () => {
    const picked: string[] = [];
    const root = render({ tabs, onValueChange: (v: string) => picked.push(v) });
    key(tab(root, "Home"), "a");
    expect(picked).toEqual([]);
  });

  it("keeps the rest of the tab list reachable via roving tabindex", () => {
    const root = render({ tabs });
    expect(tab(root, "Home").tabIndex).toBe(0);
    expect(tab(root, "Notifications").tabIndex).toBe(-1);
  });

  it("exports the component as ExpandableTabs", () => {
    expect(ExpandableTabs).toBeTypeOf("function");
  });
});
