import { afterEach, describe, expect, it } from "vitest";
import { flushSync, mount, unmount } from "svelte";
import { ContentQuote } from "./index";
import Quote from "./fixtures/quote.svelte";

describe("ContentQuote", () => {
  let target: HTMLElement | undefined;
  let instance: ReturnType<typeof mount> | undefined;

  const render = (): HTMLElement => {
    target = document.createElement("div");
    document.body.appendChild(target);
    instance = mount(Quote, { target });
    flushSync();
    return target;
  };

  afterEach(() => {
    if (instance) unmount(instance);
    instance = undefined;
    target?.remove();
    target = undefined;
  });

  it("renders a figure with the quote as a blockquote", () => {
    const root = render();
    expect(root.querySelector("[data-slot='content-quote']")?.tagName).toBe("FIGURE");
    expect(root.querySelector("blockquote p")?.textContent).toContain("never has to coordinate");
    expect(root.querySelector("[data-slot='content-quote-text']")?.textContent).toContain("never has to coordinate");
  });

  it("renders the attribution in a figcaption after a rule", () => {
    const root = render();
    const cite = root.querySelector("[data-slot='content-quote-cite']") as HTMLElement;
    expect(cite.tagName).toBe("FIGCAPTION");
    expect(cite.textContent).toContain("Ines Kovac");
    expect(cite.querySelector("span[aria-hidden='true']")).not.toBeNull();
  });

  it("exports Root, Text and Cite under ContentQuote", () => {
    expect(ContentQuote.Root).toBeTypeOf("function");
    expect(ContentQuote.Text).toBeTypeOf("function");
    expect(ContentQuote.Cite).toBeTypeOf("function");
  });
});
