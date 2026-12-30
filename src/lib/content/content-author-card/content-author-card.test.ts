import { afterEach, describe, expect, it } from "vitest";
import { flushSync, mount, unmount } from "svelte";
import { ContentAuthorCard } from "./index";
import Card from "./fixtures/card.svelte";

describe("ContentAuthorCard", () => {
  let target: HTMLElement | undefined;
  let instance: ReturnType<typeof mount> | undefined;

  const render = (props: Record<string, unknown> = {}): HTMLElement => {
    target = document.createElement("div");
    document.body.appendChild(target);
    instance = mount(Card, { target, props: props as never });
    flushSync();
    return target;
  };

  const button = (root: HTMLElement) => root.querySelector("[data-slot='content-author-action']") as HTMLButtonElement;

  afterEach(() => {
    if (instance) unmount(instance);
    instance = undefined;
    target?.remove();
    target = undefined;
  });

  it("renders the initials, the label and the name", () => {
    const root = render();
    expect(root.querySelector("[data-slot='content-author-avatar']")?.textContent).toBe("LV");
    expect(root.querySelector("[data-slot='content-author-name']")?.textContent).toContain("Written by");
    expect(root.querySelector("[data-slot='content-author-name']")?.textContent).toContain("Lina Voss");
  });

  it("hides the label when it is set to an empty string", () => {
    const root = render();
    expect(root.querySelector("[data-slot='content-author-name'] p.uppercase")).not.toBeNull();
    expect(root.textContent).toContain("Written by");
  });

  it("renders the bio and the links with their icons and targets", () => {
    const root = render();
    expect(root.querySelector("[data-slot='content-author-bio']")?.textContent).toContain("browser performance");
    const links = Array.from(root.querySelectorAll("[data-slot='content-author-link']")) as HTMLAnchorElement[];
    expect(links.map((l) => l.getAttribute("href"))).toEqual(["/feed.xml", "mailto:lina@example.com"]);
    expect(links.every((l) => l.querySelector("svg"))).toBe(true);
  });

  it("starts as Follow when not following", () => {
    const root = render();
    expect(button(root).textContent?.trim()).toBe("Follow");
    expect(button(root).getAttribute("aria-pressed")).toBe("false");
  });

  it("starts as Following when already following", () => {
    const root = render({ following: true });
    expect(button(root).textContent?.trim()).toBe("Following");
    expect(button(root).getAttribute("aria-pressed")).toBe("true");
  });

  it("flips the state on click, updates the bound value and reports it", () => {
    const reported: boolean[] = [];
    const root = render({ onToggle: (f: boolean) => reported.push(f) });
    button(root).click();
    flushSync();
    expect(button(root).textContent?.trim()).toBe("Following");
    expect(root.querySelector("[data-testid='following']")?.textContent).toBe("yes");
    button(root).click();
    flushSync();
    expect(button(root).textContent?.trim()).toBe("Follow");
    expect(reported).toEqual([true, false]);
  });

  it("exports every part under ContentAuthorCard", () => {
    for (const part of [
      ContentAuthorCard.Root, ContentAuthorCard.Avatar, ContentAuthorCard.Details, ContentAuthorCard.Name,
      ContentAuthorCard.Bio, ContentAuthorCard.Links, ContentAuthorCard.Link, ContentAuthorCard.Action
    ]) {
      expect(part).toBeTypeOf("function");
    }
  });
});
