import { afterEach, describe, expect, it } from "vitest";
import { flushSync, mount, unmount } from "svelte";
import { Bento } from "./index";
import Fixture from "./fixtures/bento.svelte";

describe("Bento", () => {
  let target: HTMLElement | undefined;
  let instance: ReturnType<typeof mount> | undefined;

  const render = (props: Record<string, unknown> = {}): HTMLElement => {
    target = document.createElement("div");
    document.body.appendChild(target);
    instance = mount(Fixture, { target, props: props as never });
    flushSync();
    return target;
  };

  const boxes = (root: HTMLElement) => Array.from(root.querySelectorAll("[data-slot='bento-box']")) as HTMLElement[];

  afterEach(() => {
    if (instance) unmount(instance);
    instance = undefined;
    target?.remove();
    target = undefined;
  });

  it("stacks two rows inside the root", () => {
    const root = render();
    const rows = root.querySelectorAll("[data-slot='bento-row']");
    expect(root.querySelector("[data-slot='bento']")).not.toBeNull();
    expect(rows).toHaveLength(2);
  });

  it("makes rows stack on phones and sit side by side with wrapping from sm", () => {
    const root = render();
    const row = root.querySelector("[data-slot='bento-row']") as HTMLElement;
    expect(row.className).toContain("flex-col");
    expect(row.className).toContain("sm:flex-row");
    expect(row.className).toContain("sm:flex-wrap");
  });

  it("gives each box a flex-grow equal to its span", () => {
    const root = render();
    const [first, second] = boxes(root);
    expect(first.dataset.span).toBe("2");
    expect(first.style.flexGrow).toBe("2");
    expect(second.style.flexGrow).toBe("1");
  });

  it("uses a span of 1 by default and clamps spans below 1", () => {
    const root = render({ rowTwoSpan: 0 });
    const composable = boxes(root).find((b) => b.textContent?.includes("Composable")) as HTMLElement;
    expect(composable.dataset.span).toBe("1");
    expect(composable.style.flexGrow).toBe("1");
  });

  it("removes a box from its row and the rest of the row keeps its span", () => {
    const root = render({ showThird: false });
    const rowTwo = root.querySelectorAll("[data-slot='bento-row']")[1];
    expect(rowTwo.querySelectorAll("[data-slot='bento-box']")).toHaveLength(2);
    const composable = boxes(root).find((b) => b.textContent?.includes("Composable")) as HTMLElement;
    expect(composable.style.flexGrow).toBe("2");
  });

  it("renders the icon, title and description of a box", () => {
    const root = render();
    const first = boxes(root)[0];
    expect(first.querySelector("[data-slot='bento-box-icon'] svg")).not.toBeNull();
    expect(first.querySelector("h3")?.textContent).toBe("Fast by default");
    expect(first.textContent).toContain("Server components and edge caching.");
  });

  it("uses tighter padding on phones and wider padding from sm", () => {
    const root = render();
    const box = boxes(root)[0];
    expect(box.className).toContain("p-5");
    expect(box.className).toContain("sm:p-6");
  });

  it("keeps a box from shrinking below 14rem from sm and lets long words break", () => {
    const root = render();
    const box = boxes(root)[0];
    expect(box.className).toContain("sm:min-w-56");
    expect(box.className).toContain("break-words");
  });

  it("exports Root, Row and Box under Bento", () => {
    expect(Bento.Root).toBeTypeOf("function");
    expect(Bento.Row).toBeTypeOf("function");
    expect(Bento.Box).toBeTypeOf("function");
  });
});
