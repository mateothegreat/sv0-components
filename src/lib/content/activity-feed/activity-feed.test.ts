import { afterEach, describe, expect, it } from "vitest";
import { flushSync, mount, unmount } from "svelte";
import { ActivityFeed } from "./index";
import Fixture from "./fixtures/activity-feed.svelte";

describe("ActivityFeed", () => {
  let target: HTMLElement | undefined;
  let instance: ReturnType<typeof mount> | undefined;

  const render = (props: Record<string, unknown> = {}): HTMLElement => {
    target = document.createElement("div");
    document.body.appendChild(target);
    instance = mount(Fixture, { target, props: props as never });
    flushSync();
    return target;
  };

  afterEach(async () => {
    if (instance) await unmount(instance);
    instance = undefined;
    target?.remove();
    target = undefined;
  });

  it("exposes every composable part", () => {
    expect(Object.keys(ActivityFeed).sort()).toEqual(["Item", "ItemContent", "ItemHeader", "ItemTime", "ItemTitle", "Root"]);
  });

  it("renders the root as a list with one row per Item", () => {
    const root = render();
    expect(root.querySelector("[data-slot='activity-feed'] ol")).not.toBeNull();
    expect(root.querySelectorAll("[data-slot='activity-item']")).toHaveLength(2);
  });

  it("renders the title only when one is given", () => {
    expect(render({ title: "Team activity" }).querySelector("h2")?.textContent).toBe("Team activity");
    document.body.innerHTML = "";
    expect(render().querySelector("h2")).toBeNull();
  });

  it("places the title and time in the header, and the content below", () => {
    const root = render();
    const item = root.querySelector("[data-slot='activity-item']") as HTMLElement;
    const header = item.querySelector("[data-slot='activity-item-header']") as HTMLElement;
    expect(header.querySelector("[data-slot='activity-item-title']")?.textContent).toBe("Build passed");
    const time = header.querySelector("[data-slot='activity-item-time']") as HTMLTimeElement;
    expect(time.textContent).toBe("5 hrs ago");
    expect(time.getAttribute("datetime")).toBe("2026-03-06T18:20:00");
    expect(item.querySelector("[data-slot='activity-item-content']")?.textContent).toBe("Main is green.");
  });

  it("uses a custom marker when the item passes one, and a dot otherwise", () => {
    expect(render({ withMarker: true }).querySelector("[data-testid='custom-marker']")).not.toBeNull();
    document.body.innerHTML = "";
    const plain = render();
    expect(plain.querySelector("[data-testid='custom-marker']")).toBeNull();
    expect(plain.querySelector("[data-slot='activity-marker'] span.rounded-full")).not.toBeNull();
  });

  it("draws the joining line on every row except one marked last", () => {
    const lines = render().querySelectorAll("[data-slot='activity-marker'] ~ span");
    expect(lines).toHaveLength(2);
    document.body.innerHTML = "";
    const withLast = render({ last: true }).querySelectorAll("[data-slot='activity-marker'] ~ span");
    expect(withLast).toHaveLength(1);
  });

  it("renders the actions beside the heading when given", () => {
    const root = render({ title: "Team activity", withActions: true });
    const header = root.querySelector("[data-slot='activity-feed'] header") as HTMLElement;
    expect(header.querySelector("h2")?.textContent).toBe("Team activity");
    expect(header.querySelector("[data-testid='feed-action']")).not.toBeNull();
  });

  it("renders no heading or action when neither is given", () => {
    const root = render();
    expect(root.querySelector("[data-slot='activity-feed'] h2")).toBeNull();
    expect(root.querySelector("[data-testid='feed-action']")).toBeNull();
  });
});
