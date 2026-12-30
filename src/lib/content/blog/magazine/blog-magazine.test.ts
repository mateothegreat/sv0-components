import { afterEach, describe, expect, it } from "vitest";
import { flushSync, mount, unmount } from "svelte";
import { BlogMagazine } from "./index";
import Magazine from "./fixtures/magazine.svelte";

describe("BlogMagazine", () => {
  let target: HTMLElement | undefined;
  let instance: ReturnType<typeof mount> | undefined;

  const render = (): HTMLElement => {
    target = document.createElement("div");
    document.body.appendChild(target);
    instance = mount(Magazine, { target });
    flushSync();
    return target;
  };

  afterEach(() => {
    if (instance) unmount(instance);
    instance = undefined;
    target?.remove();
    target = undefined;
  });

  it("lays out the header, the featured row and the footer in order", () => {
    const root = render();
    const section = root.querySelector("[data-slot='blog-magazine']") as HTMLElement;
    const order = Array.from(section.children).map((el) => el.getAttribute("data-slot"));
    expect(order).toEqual(["blog-magazine-header", "blog-magazine-row", "blog-magazine-footer"]);
  });

  it("splits the header with justify-between", () => {
    const root = render();
    const header = root.querySelector("[data-slot='blog-magazine-header']") as HTMLElement;
    expect(header.className).toContain("justify-between");
    expect(header.textContent).toContain("all issues");
  });

  it("shows the image caption and the lead story in the row", () => {
    const root = render();
    expect(root.querySelector("[data-slot='blog-magazine-image'] figcaption")?.textContent).toContain("cold starts");
    expect(root.querySelector("[data-slot='blog-magazine-callout'] h3")?.textContent).toContain("92%");
  });

  it("renders one card per post with title and date footer", () => {
    const root = render();
    const cards = root.querySelectorAll("[data-slot='blog-magazine-card']");
    expect(cards).toHaveLength(3);
    expect(cards[0].querySelector("h3")?.textContent).toContain("Preview deployments");
    expect(cards[0].querySelector("p")?.textContent).toBe("2026-06-21");
  });

  it("omits the image when no src is given and still draws the frame", () => {
    const root = render();
    expect(root.querySelector("[data-slot='blog-magazine-image'] img")).toBeNull();
    expect(root.querySelector("[data-slot='blog-magazine-image']")).not.toBeNull();
  });

  it("exports every part under BlogMagazine", () => {
    for (const part of [BlogMagazine.Root, BlogMagazine.Header, BlogMagazine.Row, BlogMagazine.Image, BlogMagazine.Callout, BlogMagazine.Footer, BlogMagazine.Card]) {
      expect(part).toBeTypeOf("function");
    }
  });
});
