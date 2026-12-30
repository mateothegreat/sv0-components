import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { flushSync, mount, unmount } from "svelte";
import Terminal from "./terminal.svelte";
import type { TerminalLine } from "./index";

const lines: TerminalLine[] = [
  { type: "input", text: "npx shadcn@latest init" },
  { type: "output", text: "Found Vite + React + Tailwind v4", tone: "success" }
];

describe("Terminal", () => {
  let target: HTMLElement;
  let component: ReturnType<typeof mount> | undefined;

  const render = (props: Record<string, unknown>) => {
    component = mount(Terminal, { target, props: props as never });
    flushSync();
    return target;
  };

  /** Advance fake timers in small steps so each chained timeout gets scheduled and flushed. */
  const advance = (ms: number) => {
    for (let elapsed = 0; elapsed < ms; elapsed += 10) {
      vi.advanceTimersByTime(10);
      flushSync();
    }
  };

  beforeEach(() => {
    vi.useFakeTimers();
    target = document.createElement("div");
    document.body.appendChild(target);
  });

  afterEach(() => {
    if (component) unmount(component);
    component = undefined;
    target.remove();
    vi.useRealTimers();
  });

  it("renders the title and defaults to zsh", () => {
    render({ lines: [] });
    expect(target.textContent).toContain("zsh");
  });

  it("uses a custom title", () => {
    render({ lines: [], title: "bash" });
    expect(target.textContent).toContain("bash");
  });

  it("types input characters one at a time at the given speed", () => {
    render({ lines, speed: 20 });
    expect(target.textContent).not.toContain("npx");

    advance(20);
    expect(target.textContent).toContain("n");
    expect(target.textContent).not.toContain("np");

    advance(20 * 21);
    expect(target.textContent).toContain("npx shadcn@latest init");
  });

  it("shows output lines after the typed command finishes", () => {
    render({ lines, speed: 10, pause: 100 });
    advance(10 * lines[0].text.length + 100 + 120);
    expect(target.textContent).toContain("Found Vite + React + Tailwind v4");
  });

  it("applies the success tone class to output lines", () => {
    render({ lines, speed: 1, pause: 1 });
    advance(1000);
    const output = Array.from(target.querySelectorAll("[role='log'] > div")).find((el) =>
      el.textContent?.includes("Found Vite")
    );
    expect(output?.className).toContain("text-green-600");
  });

  it("applies the muted tone class to muted lines", () => {
    render({ lines: [{ type: "output", text: "hint", tone: "muted" }], animate: false });
    const row = Array.from(target.querySelectorAll("[role='log'] > div")).find((el) => el.textContent?.trim() === "hint");
    expect(row?.className).toContain("text-zinc-500");
  });

  it("renders no tone class when tone is omitted", () => {
    render({ lines: [{ type: "output", text: "plain" }], animate: false });
    const row = Array.from(target.querySelectorAll("[role='log'] > div")).find((el) => el.textContent?.trim() === "plain");
    expect(row?.className).not.toContain("text-green-600");
    expect(row?.className).not.toContain("text-zinc-500");
  });

  it("renders a $ prompt only for input lines", () => {
    render({ lines: [...lines], animate: false });
    const prompts = Array.from(target.querySelectorAll("span")).filter(
      (el) => el.textContent === "$"
    );
    expect(prompts).toHaveLength(1);
  });

  it("shows every line immediately when animate is false", () => {
    render({ lines, animate: false });
    expect(target.textContent).toContain("npx shadcn@latest init");
    expect(target.textContent).toContain("Found Vite + React + Tailwind v4");
  });

  it("stops at the last line when loop is false", () => {
    render({ lines, speed: 1, pause: 1 });
    advance(10_000);
    const text = target.textContent ?? "";
    expect(text.split("npx shadcn@latest init").length - 1).toBe(1);
  });

  it("restarts typing from the first line when loop is true", () => {
    render({ lines, speed: 1, pause: 1, loop: true });
    advance(200);
    // Finished the sequence; wait for the 2600ms loop delay, then the first line types again.
    advance(2600 + 50);
    expect(target.textContent).toContain("n");
  });

  it("applies the class prop merged with the default classes", () => {
    render({ lines: [], class: "custom-class" });
    const root = target.querySelector("[data-slot='terminal']");
    expect(root?.className).toContain("custom-class");
    expect(root?.className).toContain("font-mono");
  });

  it("forwards native attributes to the root element", () => {
    render({ lines: [], id: "term-1", "data-testid": "term" });
    const root = target.querySelector("#term-1");
    expect(root?.getAttribute("data-testid")).toBe("term");
  });

  it("handles an empty line list without errors", () => {
    render({ lines: [], speed: 1, pause: 1 });
    advance(500);
    expect(target.querySelector("[role='log']")?.textContent?.trim()).toBe("");
  });
});
