import { afterEach, describe, expect, it } from "vitest";
import { flushSync, mount, unmount } from "svelte";
import { badgeStyleSet } from "./index";
import BadgeHarness from "./badge-harness.svelte";

describe("badge styleset", () => {
  it("applies the default variant and size when none are given", () => {
    const classes = badgeStyleSet({});
    expect(classes).toContain("bg-primary");
    expect(classes).toContain("h-6");
  });

  it("applies the chosen variant and size", () => {
    const classes = badgeStyleSet({ variant: "outline", size: "pill" });
    expect(classes).toContain("border-border");
    expect(classes).toContain("h-8");
    expect(classes).not.toContain("bg-primary");
  });

  it("gives each size its own height, growing from xs to pill", () => {
    expect(badgeStyleSet({ size: "xs" })).toContain("h-4");
    expect(badgeStyleSet({ size: "sm" })).toContain("h-5");
    expect(badgeStyleSet({ size: "default" })).toContain("h-6");
    expect(badgeStyleSet({ size: "pill" })).toContain("h-8");
  });

  it("keeps the text case as written in every size", () => {
    for (const size of ["default", "xs", "sm", "pill"] as const) {
      expect(badgeStyleSet({ size })).not.toContain("capitalize");
    }
  });

  it("merges a custom class", () => {
    expect(badgeStyleSet({ variant: "secondary" }, "custom-class")).toContain("custom-class");
  });
});

describe("Badge", () => {
  let target: HTMLElement | undefined;
  let instance: ReturnType<typeof mount> | undefined;

  const render = (props: Record<string, unknown>): HTMLElement => {
    target = document.createElement("div");
    document.body.appendChild(target);
    instance = mount(BadgeHarness, { target, props });
    flushSync();
    return target;
  };

  afterEach(async () => {
    if (instance) await unmount(instance);
    instance = undefined;
    target?.remove();
    target = undefined;
  });

  it("renders a span with the default styles", () => {
    const root = render({});
    const badge = root.querySelector("[data-slot='badge']") as HTMLElement;
    expect(badge.tagName).toBe("SPAN");
    expect(badge.textContent).toBe("New");
    expect(badge.className).toContain("bg-primary");
  });

  it("renders a link when href is set", () => {
    const root = render({ href: "/docs", variant: "outline" });
    const badge = root.querySelector("[data-slot='badge']") as HTMLAnchorElement;
    expect(badge.tagName).toBe("A");
    expect(badge.getAttribute("href")).toBe("/docs");
    expect(badge.className).toContain("border-border");
  });
});
