import { afterEach, describe, expect, it } from "vitest";
import { flushSync, mount, unmount } from "svelte";
import { ContentListCard } from "./index";
import Card from "./fixtures/card.svelte";

describe("ContentListCard", () => {
  let target: HTMLElement | undefined;
  let instance: ReturnType<typeof mount> | undefined;

  const render = (props: Record<string, unknown> = {}): HTMLElement => {
    target = document.createElement("div");
    document.body.appendChild(target);
    instance = mount(Card, { target, props: props as never });
    flushSync();
    return target;
  };

  afterEach(() => {
    if (instance) unmount(instance);
    instance = undefined;
    target?.remove();
    target = undefined;
  });

  it("renders the card with its title in uppercase styling", () => {
    const root = render();
    expect(root.querySelector("[data-slot='content-list-card']")).not.toBeNull();
    const title = root.querySelector("[data-slot='content-list-card-title']") as HTMLElement;
    expect(title.textContent).toBe("Key takeaways");
    expect(title.className).toContain("uppercase");
  });

  it("renders one numbered list item per entry, numbered from 1", () => {
    const root = render({ items: ["Measure", "Serialize", "Move"] });
    const items = root.querySelectorAll("[data-slot='content-list-card-item']");
    expect(items).toHaveLength(3);
    const numbers = Array.from(root.querySelectorAll("[data-slot='content-list-card-number']")).map((n) => n.textContent);
    expect(numbers).toEqual(["1", "2", "3"]);
    expect(items[1].textContent).toContain("Serialize");
  });

  it("renders the list as an ordered list", () => {
    const root = render();
    expect(root.querySelector("[data-slot='content-list-card-list']")?.tagName).toBe("OL");
  });

  it("hides the number from assistive tech", () => {
    const root = render();
    const number = root.querySelector("[data-slot='content-list-card-number']");
    expect(number?.getAttribute("aria-hidden")).toBe("true");
  });

  it("exports Root, Title, List and Item under ContentListCard", () => {
    expect(ContentListCard.Root).toBeTypeOf("function");
    expect(ContentListCard.Title).toBeTypeOf("function");
    expect(ContentListCard.List).toBeTypeOf("function");
    expect(ContentListCard.Item).toBeTypeOf("function");
  });
});
