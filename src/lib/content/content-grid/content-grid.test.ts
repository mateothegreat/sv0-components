import { afterEach, describe, expect, it } from "vitest";
import { flushSync, mount, unmount } from "svelte";
import { ContentGrid } from "./index";
import Grid from "./fixtures/grid.svelte";

describe("ContentGrid", () => {
  let target: HTMLElement | undefined;
  let instance: ReturnType<typeof mount> | undefined;

  const render = (props: Record<string, unknown> = {}): HTMLElement => {
    target = document.createElement("div");
    document.body.appendChild(target);
    instance = mount(Grid, { target, props: props as never });
    flushSync();
    return target;
  };

  afterEach(() => {
    if (instance) unmount(instance);
    instance = undefined;
    target?.remove();
    target = undefined;
  });

  it("renders one item per ContentGrid.Item inside the grid root", () => {
    const root = render();
    const grid = root.querySelector("[data-slot='content-grid']") as HTMLElement;
    expect(grid).not.toBeNull();
    expect(grid.querySelectorAll("[data-slot='content-grid-item']")).toHaveLength(2);
  });

  it("uses three columns by default and two or four when asked", () => {
    const def = render();
    expect((def.querySelector("[data-slot='content-grid']") as HTMLElement).className).toContain("lg:grid-cols-3");
    target?.remove();
    if (instance) unmount(instance);

    const two = render({ columns: 2 });
    expect((two.querySelector("[data-slot='content-grid']") as HTMLElement).className).toContain("sm:grid-cols-2");
    expect((two.querySelector("[data-slot='content-grid']") as HTMLElement).className).not.toContain("lg:grid-cols-3");
    target?.remove();
    if (instance) unmount(instance);

    const four = render({ columns: 4 });
    expect((four.querySelector("[data-slot='content-grid']") as HTMLElement).className).toContain("xl:grid-cols-4");
  });

  it("shows the name, description and the logo", () => {
    const root = render();
    const first = root.querySelector("[data-slot='content-grid-item']") as HTMLElement;
    expect(first.querySelector("h3")?.textContent).toBe("Stripe");
    expect(first.textContent).toContain("Sync customers and invoices into each account.");
    expect(first.querySelector("[data-slot='content-grid-logo'] svg")).not.toBeNull();
  });

  it("omits the logo when no logo snippet is given", () => {
    const root = render({ withLogo: false });
    expect(root.querySelector("[data-slot='content-grid-logo']")).toBeNull();
  });

  it("shows a link with the default label, or a custom one, only when href is given", () => {
    const root = render();
    const links = Array.from(root.querySelectorAll("a"));
    expect(links).toHaveLength(2);
    expect(links[0].getAttribute("href")).toBe("/integrations/stripe");
    expect(links[0].textContent?.trim()).toBe("Learn more");
    expect(links[0].getAttribute("aria-label")).toBe("Learn more about Stripe");
    expect(links[1].textContent?.trim()).toBe("Open guide");
  });

  it("renders no link without href", () => {
    const root = render({ withLink: false });
    expect(root.querySelectorAll("a")).toHaveLength(0);
  });

  it("exports Root and Item under ContentGrid", () => {
    expect(ContentGrid.Root).toBeTypeOf("function");
    expect(ContentGrid.Item).toBeTypeOf("function");
  });
});
