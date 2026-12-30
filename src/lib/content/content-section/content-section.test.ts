import { afterEach, describe, expect, it } from "vitest";
import { flushSync, mount, unmount } from "svelte";
import { ContentSection, clampCount } from "./index";
import Section from "./fixtures/section.svelte";

describe("clampCount", () => {
  it("keeps counts between 1 and 6 and rounds them", () => {
    expect(clampCount(0)).toBe(1);
    expect(clampCount(-3)).toBe(1);
    expect(clampCount(3.4)).toBe(3);
    expect(clampCount(3.6)).toBe(4);
    expect(clampCount(9)).toBe(6);
  });
});

describe("ContentSection", () => {
  let target: HTMLElement | undefined;
  let instance: ReturnType<typeof mount> | undefined;

  const render = (props: Record<string, unknown> = {}): HTMLElement => {
    target = document.createElement("div");
    document.body.appendChild(target);
    instance = mount(Section, { target, props: props as never });
    flushSync();
    return target;
  };

  const section = (root: HTMLElement) => root.querySelector("[data-slot='content-section']") as HTMLElement;

  afterEach(() => {
    if (instance) unmount(instance);
    instance = undefined;
    target?.remove();
    target = undefined;
  });

  it("renders title, media and body in order", () => {
    const root = render();
    const slots = Array.from(section(root).children).map((el) => el.getAttribute("data-slot"));
    expect(slots).toEqual(["content-section-title", "content-section-media", "content-section-body"]);
  });

  it("uses two columns by default for a horizontal split", () => {
    const root = render();
    expect(section(root).style.gridTemplateColumns).toBe("repeat(2, minmax(0px, 1fr))");
    expect(section(root).dataset.orientation).toBe("horizontal");
    expect(section(root).dataset.variant).toBe("split");
  });

  it("makes count columns for horizontal and count rows for vertical", () => {
    const three = render({ count: 3 });
    expect(section(three).style.gridTemplateColumns).toBe("repeat(3, minmax(0px, 1fr))");
    target?.remove();
    if (instance) unmount(instance);

    const rows = render({ orientation: "vertical", count: 4 });
    expect(section(rows).style.gridTemplateRows).toBe("repeat(4, auto)");
    expect(section(rows).style.gridTemplateColumns).toBe("");
    expect(section(rows).dataset.orientation).toBe("vertical");
  });

  it("clamps an out-of-range count", () => {
    const root = render({ count: 12 });
    expect(section(root).style.gridTemplateColumns).toBe("repeat(6, minmax(0px, 1fr))");
  });

  it("uses a single column for the stacked variant", () => {
    const root = render({ variant: "stacked", count: 3 });
    expect(section(root).style.gridTemplateColumns).toBe("minmax(0px, 1fr)");
    expect(section(root).dataset.variant).toBe("stacked");
  });

  it("exports Root, Title, Media and Body under ContentSection", () => {
    expect(ContentSection.Root).toBeTypeOf("function");
    expect(ContentSection.Title).toBeTypeOf("function");
    expect(ContentSection.Media).toBeTypeOf("function");
    expect(ContentSection.Body).toBeTypeOf("function");
  });
});
