import { afterEach, describe, expect, it } from "vitest";
import { flushSync, mount, unmount } from "svelte";
import { HeroSection } from "./index";
import Hero from "./fixtures/hero.svelte";

describe("HeroSection", () => {
  let target: HTMLElement | undefined;
  let instance: ReturnType<typeof mount> | undefined;

  const render = (): HTMLElement => {
    target = document.createElement("div");
    document.body.appendChild(target);
    instance = mount(Hero, { target });
    flushSync();
    return target;
  };

  afterEach(() => {
    if (instance) unmount(instance);
    instance = undefined;
    target?.remove();
    target = undefined;
  });

  it("renders the section with content and media", () => {
    const root = render();
    const hero = root.querySelector("[data-slot='hero-section']") as HTMLElement;
    expect(hero.tagName).toBe("SECTION");
    expect(hero.querySelector("[data-slot='hero-section-content']")).not.toBeNull();
    expect(hero.querySelector("[data-slot='hero-section-media']")).not.toBeNull();
  });

  it("renders the title as a level-one heading", () => {
    const root = render();
    expect(root.querySelector("h1")?.textContent).toBe("Ship the work, skip the busywork");
  });

  it("renders the description", () => {
    const root = render();
    expect(root.querySelector("[data-slot='hero-section-description']")?.textContent).toContain("one workspace");
  });

  it("links the announcement and shows its label and arrow", () => {
    const root = render();
    const announcement = root.querySelector("[data-slot='hero-section-announcement']") as HTMLAnchorElement;
    expect(announcement.tagName).toBe("A");
    expect(announcement.getAttribute("href")).toBe("/changelog");
    expect(announcement.textContent).toContain("New");
    expect(announcement.textContent).toContain("Workflows now run on a schedule");
    expect(announcement.querySelector("svg")).not.toBeNull();
  });

  it("renders the default action as a filled link and the ghost action without the fill", () => {
    const root = render();
    const actions = Array.from(root.querySelectorAll("[data-slot='hero-section-action']")) as HTMLAnchorElement[];
    expect(actions).toHaveLength(2);
    expect(actions[0].getAttribute("href")).toBe("/signup");
    expect(actions[0].className).toContain("bg-zinc-900");
    expect(actions[1].className).toContain("hover:bg-zinc-100");
    expect(actions[1].className).not.toContain("bg-zinc-900");
  });

  it("frames the media when variant is framed", () => {
    const root = render();
    const media = root.querySelector("[data-slot='hero-section-media']") as HTMLElement;
    expect(media.dataset.variant).toBe("framed");
    expect(media.className).toContain("rounded-2xl");
    expect(media.querySelector("img")?.getAttribute("alt")).toBe("The workspace");
  });

  it("exports every part under HeroSection", () => {
    for (const part of [
      HeroSection.Root,
      HeroSection.Content,
      HeroSection.Announcement,
      HeroSection.Title,
      HeroSection.Description,
      HeroSection.Actions,
      HeroSection.Action,
      HeroSection.Media
    ]) {
      expect(part).toBeTypeOf("function");
    }
  });
});
