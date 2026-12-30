import { afterEach, describe, expect, it } from "vitest";
import { flushSync, mount, unmount } from "svelte";
import { AppShell } from "./index";
import Shell from "./fixtures/shell.svelte";

describe("AppShell", () => {
  let target: HTMLElement | undefined;
  let instance: ReturnType<typeof mount> | undefined;

  const render = (): HTMLElement => {
    target = document.createElement("div");
    document.body.appendChild(target);
    instance = mount(Shell, { target });
    flushSync();
    return target;
  };

  afterEach(() => {
    if (instance) unmount(instance);
    instance = undefined;
    target?.remove();
    target = undefined;
  });

  it("frames the header and the body", () => {
    const root = render();
    const frame = root.querySelector("[data-slot='app-shell']") as HTMLElement;
    expect(frame.querySelector("[data-slot='app-shell-header']")?.textContent).toContain("Workspace");
    expect(frame.querySelector("[data-slot='app-shell-body']")).not.toBeNull();
  });

  it("puts the sidebar, main and panel in the body, in that order", () => {
    const root = render();
    const grid = root.querySelector("[data-slot='app-shell-body'] > div") as HTMLElement;
    const order = Array.from(grid.children).map((el) => el.getAttribute("data-slot"));
    expect(order).toEqual(["app-shell-sidebar", "app-shell-main", "app-shell-panel"]);
  });

  it("collapses the sidebar and panel by container width, not viewport width", () => {
    const root = render();
    const sidebar = root.querySelector("[data-slot='app-shell-sidebar']") as HTMLElement;
    const panel = root.querySelector("[data-slot='app-shell-panel']") as HTMLElement;
    expect(sidebar.className).toContain("hidden");
    expect(sidebar.className).toContain("@lg:flex");
    expect(panel.className).toContain("hidden");
    expect(panel.className).toContain("@4xl:flex");
  });

  it("wraps the grid in a container, with two columns from 32rem, three from 56rem, one below", () => {
    const root = render();
    const outer = root.querySelector("[data-slot='app-shell-body']") as HTMLElement;
    expect(outer.className).toContain("@container");
    const grid = outer.firstElementChild as HTMLElement;
    expect(grid.className).toContain("grid-cols-1");
    expect(grid.className).toContain("@lg:grid-cols-[14rem_minmax(0,1fr)]");
    expect(grid.className).toContain("@4xl:grid-cols-[14rem_minmax(0,1fr)_20rem]");
  });

  it("lets the main column scroll and shrink", () => {
    const root = render();
    const main = root.querySelector("[data-slot='app-shell-main']") as HTMLElement;
    expect(main.className).toContain("overflow-y-auto");
    expect(main.className).toContain("min-w-0");
    expect(main.textContent).toBe("Middle");
  });

  it("exports every part under AppShell", () => {
    for (const part of [AppShell.Root, AppShell.Header, AppShell.Body, AppShell.Sidebar, AppShell.Main, AppShell.Panel]) {
      expect(part).toBeTypeOf("function");
    }
  });
});
