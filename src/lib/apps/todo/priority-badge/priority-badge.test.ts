import type { ComponentProps } from "svelte";
import { afterEach, describe, expect, it } from "vitest";
import { flushSync, mount, unmount } from "svelte";
import { priorityBadgeStyleSet } from "./index";
import PriorityBadgeHarness from "./priority-badge-harness.svelte";

describe("priority badge styleset", () => {
  it("colours each priority differently", () => {
    expect(priorityBadgeStyleSet({ priority: "high" })).toContain(
      "text-rose-700"
    );
    expect(priorityBadgeStyleSet({ priority: "medium" })).toContain(
      "text-amber-700"
    );
    expect(priorityBadgeStyleSet({ priority: "low" })).toContain(
      "text-sky-700"
    );
  });

  it("falls back to medium when no priority is given", () => {
    expect(priorityBadgeStyleSet({})).toContain("text-amber-700");
  });
});

describe("PriorityBadge", () => {
  let target: HTMLElement | undefined;
  let instance: ReturnType<typeof mount> | undefined;

  const render = (
    props: ComponentProps<typeof PriorityBadgeHarness> = {}
  ): HTMLElement => {
    target = document.createElement("div");
    document.body.appendChild(target);
    instance = mount(PriorityBadgeHarness, { target, props });
    flushSync();
    return target;
  };

  afterEach(async () => {
    if (instance) await unmount(instance);
    instance = undefined;
    target?.remove();
    target = undefined;
  });

  it("renders the label for the priority", () => {
    const root = render({ priority: "high" });
    const badge = root.querySelector(
      "[data-slot='priority-badge']"
    ) as HTMLElement;
    expect(badge.textContent?.trim()).toBe("High");
    expect(badge.dataset.priority).toBe("high");
    expect(badge.className).toContain("text-rose-700");
  });

  it("renders custom children instead of the label", () => {
    const root = render({ priority: "low", text: "Later" });
    expect(root.textContent?.trim()).toBe("Later");
  });
});
