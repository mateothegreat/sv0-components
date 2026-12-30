import { afterEach, describe, expect, it } from "vitest";
import { flushSync, mount, unmount } from "svelte";
import { Timeline } from "./index";
import Fixture from "./fixtures/timeline.svelte";

describe("Timeline", () => {
  let target: HTMLElement | undefined;
  let instance: ReturnType<typeof mount> | undefined;

  const render = (): HTMLElement => {
    target = document.createElement("div");
    document.body.appendChild(target);
    instance = mount(Fixture, { target });
    flushSync();
    return target;
  };

  afterEach(() => {
    if (instance) unmount(instance);
    instance = undefined;
    target?.remove();
    target = undefined;
  });

  it("wraps the list in Root and renders Items as an ordered list", () => {
    const root = render();
    const card = root.querySelector("[data-slot='timeline']") as HTMLElement;
    const list = card.querySelector("[data-slot='timeline-items']") as HTMLElement;
    expect(list.tagName).toBe("OL");
  });

  it("renders one list item per Timeline.Item", () => {
    const root = render();
    expect(root.querySelectorAll("li[data-slot='timeline-item']")).toHaveLength(3);
  });

  it("sets the state on each item", () => {
    const root = render();
    const states = Array.from(root.querySelectorAll("[data-slot='timeline-item']")).map((el) =>
      (el as HTMLElement).dataset.state
    );
    expect(states).toEqual(["complete", "current", "upcoming"]);
  });

  it("colours the dot by state", () => {
    const root = render();
    const dots = Array.from(root.querySelectorAll("[data-slot='timeline-dot']")) as HTMLElement[];
    expect(dots[0].className).toContain("bg-foreground/75");
    expect(dots[1].className).toContain("bg-primary");
    expect(dots[2].className).toContain("bg-muted-foreground/35");
  });

  it("dims the title of an upcoming item", () => {
    const root = render();
    const upcoming = root.querySelectorAll("[data-slot='timeline-item']")[2];
    expect(upcoming.querySelector("p")?.className).toContain("text-muted-foreground");
  });

  it("shows the time and the optional detail, and omits detail when not given", () => {
    const root = render();
    const items = root.querySelectorAll("[data-slot='timeline-item']");
    expect(items[0].textContent).toContain("Mar 18, 8:24 AM");
    expect(items[0].textContent).toContain("Customer checked out.");
    expect(items[2].textContent).not.toContain("Warehouse");
    expect(items[2].textContent).toContain("After delivery");
  });

  it("draws a connector line under each item that has showLine on, and none when it is off", () => {
    const root = render();
    expect(root.querySelectorAll("[data-slot='timeline-line']")).toHaveLength(2);
    const items = root.querySelectorAll("[data-slot='timeline-item']");
    expect(items[2].querySelector("[data-slot='timeline-line']")).toBeNull();
    expect(items[0].querySelector("[data-slot='timeline-line']")).not.toBeNull();
  });

  it("exports Root, Items and Item under Timeline", () => {
    expect(Timeline.Root).toBeTypeOf("function");
    expect(Timeline.Items).toBeTypeOf("function");
    expect(Timeline.Item).toBeTypeOf("function");
  });
});
