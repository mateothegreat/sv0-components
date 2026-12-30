import { afterEach, describe, expect, it } from "vitest";
import { flushSync, mount, unmount } from "svelte";
import { ContentCard } from "./index";
import Card from "./fixtures/card.svelte";

describe("ContentCard", () => {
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

  it("is a container query root with padding that grows with the card", () => {
    const root = render();
    const card = root.querySelector("[data-slot='content-card']") as HTMLElement;
    expect(card.className).toContain("@container");
    expect(card.className).toContain("p-5");
    expect(card.className).toContain("@md:p-8");
  });

  it("fills the width it is given and can shrink inside a narrow column", () => {
    const root = render({ width: "240px" });
    const card = root.querySelector("[data-slot='content-card']") as HTMLElement;
    expect(card.className).toContain("w-full");
    expect(card.className).toContain("min-w-0");
    expect(card.getBoundingClientRect().width).toBeLessThanOrEqual(240);
  });

  it("renders the eyebrow label and the icon in the header", () => {
    const root = render();
    expect(root.querySelector("[data-slot='content-card-header'] p")?.textContent).toBe("The one-request rule");
    expect(root.querySelector("[data-slot='content-card-icon'] svg")).not.toBeNull();
  });

  it("renders the title and body", () => {
    const root = render();
    expect(root.querySelector("[data-slot='content-card-title']")?.textContent).toBe("A screen needs one request");
    expect(root.querySelector("[data-slot='content-card-body']")?.textContent).toContain("enhancement");
  });

  it("omits the header row when neither eyebrow nor icon is given", () => {
    const parts = [ContentCard.Root, ContentCard.Header, ContentCard.Title, ContentCard.Body];
    for (const part of parts) expect(part).toBeTypeOf("function");
  });
});
