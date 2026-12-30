import { afterEach, describe, expect, it } from "vitest";
import { flushSync, mount, unmount } from "svelte";
import { convertCommand, PACKAGE_MANAGERS, type PackageManager } from "./index";
import Harness from "./fixtures/harness.svelte";

describe("convertCommand", () => {
  it("returns npm commands unchanged", () => {
    expect(convertCommand("npm install motion", "npm")).toBe("npm install motion");
  });

  it("converts npx to each manager's runner", () => {
    expect(convertCommand("npx shadcn@latest add button", "pnpm")).toBe("pnpm dlx shadcn@latest add button");
    expect(convertCommand("npx shadcn@latest add button", "yarn")).toBe("yarn dlx shadcn@latest add button");
    expect(convertCommand("npx shadcn@latest add button", "bun")).toBe("bunx --bun shadcn@latest add button");
  });

  it("converts install with and without packages", () => {
    expect(convertCommand("npm install motion", "pnpm")).toBe("pnpm add motion");
    expect(convertCommand("npm i motion", "yarn")).toBe("yarn add motion");
    expect(convertCommand("npm add motion", "bun")).toBe("bun add motion");
    expect(convertCommand("npm install", "pnpm")).toBe("pnpm install");
    expect(convertCommand("npm ci", "bun")).toBe("bun install");
  });

  it("converts dev and global installs", () => {
    expect(convertCommand("npm install -D tailwindcss @tailwindcss/vite", "pnpm")).toBe(
      "pnpm add -D tailwindcss @tailwindcss/vite"
    );
    expect(convertCommand("npm install --save-dev vitest", "yarn")).toBe("yarn add -D vitest");
    expect(convertCommand("npm install -D vitest", "bun")).toBe("bun add -d vitest");
    expect(convertCommand("npm i -g typescript", "pnpm")).toBe("pnpm add -g typescript");
    expect(convertCommand("npm install --global typescript", "yarn")).toBe("yarn global add typescript");
    expect(convertCommand("npm i -g typescript", "bun")).toBe("bun add -g typescript");
  });

  it("converts uninstall, run and create", () => {
    expect(convertCommand("npm uninstall left-pad", "pnpm")).toBe("pnpm remove left-pad");
    expect(convertCommand("npm rm left-pad", "bun")).toBe("bun remove left-pad");
    expect(convertCommand("npm run build", "yarn")).toBe("yarn run build");
    expect(convertCommand("npm run build", "bun")).toBe("bun run build");
    expect(convertCommand("npm create vite@latest app -- --template svelte", "pnpm")).toBe(
      "pnpm create vite@latest app --template svelte"
    );
  });

  it("falls back to the manager name for other npm subcommands and returns unknown input as written", () => {
    expect(convertCommand("npm test", "pnpm")).toBe("pnpm test");
    expect(convertCommand("  git status  ", "pnpm")).toBe("git status");
  });

  it("tokenizes around repeated and surrounding spaces", () => {
    expect(convertCommand("npx   shadcn@latest   add button", "bun")).toBe("bunx --bun shadcn@latest add button");
  });

  it("covers every offered manager", () => {
    expect(PACKAGE_MANAGERS).toEqual(["pnpm", "npm", "yarn", "bun"]);
  });
});

describe("CommandSnippet", () => {
  let target: HTMLElement;
  let instance: ReturnType<typeof mount> | undefined;

  const render = (props: Record<string, unknown>): HTMLElement => {
    target = document.createElement("div");
    document.body.appendChild(target);
    instance = mount(Harness, { target, props: props as never });
    flushSync();
    return target;
  };

  const tab = (root: HTMLElement, name: string) =>
    root.querySelector(`[role='tab'][data-pm='${name}']`) as HTMLButtonElement;

  const shown = (root: HTMLElement) => root.querySelector("code")?.textContent ?? "";

  afterEach(() => {
    if (instance) unmount(instance);
    instance = undefined;
    target?.remove();
    localStorage.clear();
  });

  it("shows the first manager by default", () => {
    const root = render({ command: "npx shadcn@latest init", storageKey: false });
    expect(shown(root)).toBe("pnpm dlx shadcn@latest init");
    expect(tab(root, "pnpm").getAttribute("aria-selected")).toBe("true");
  });

  it("uses defaultValue when nothing is saved", () => {
    const root = render({ command: "npm install motion", storageKey: false, defaultValue: "bun" });
    expect(shown(root)).toBe("bun add motion");
  });

  it("switches command when a tab is clicked and saves the choice", () => {
    const root = render({ command: "npm install motion", storageKey: "pm-click" });
    tab(root, "yarn").click();
    flushSync();
    expect(shown(root)).toBe("yarn add motion");
    expect(localStorage.getItem("pm-click")).toBe("yarn");
  });

  it("restores a saved choice on mount", () => {
    localStorage.setItem("pm-restore", "bun");
    const root = render({ command: "npm install motion", storageKey: "pm-restore" });
    expect(shown(root)).toBe("bun add motion");
  });

  it("ignores a saved value that is not a known manager", () => {
    localStorage.setItem("pm-bogus", "cargo");
    const root = render({ command: "npm install motion", storageKey: "pm-bogus" });
    expect(shown(root)).toBe("pnpm add motion");
  });

  it("does not persist when storageKey is false", () => {
    const root = render({ command: "npm install motion", storageKey: false });
    tab(root, "npm").click();
    flushSync();
    expect(shown(root)).toBe("npm install motion");
    expect(localStorage.length).toBe(0);
  });

  it("uses the controlled value and reports changes without persisting", () => {
    const picked: string[] = [];
    const root = render({
      command: "npm install motion",
      storageKey: "pm-controlled",
      value: "pnpm",
      onValueChange: (m: PackageManager) => picked.push(m)
    });
    expect(shown(root)).toBe("pnpm add motion");
    tab(root, "yarn").click();
    flushSync();
    expect(picked).toEqual(["yarn"]);
    expect(shown(root)).toBe("pnpm add motion");
    expect(localStorage.getItem("pm-controlled")).toBeNull();
  });

  it("moves selection with the arrow keys", () => {
    const root = render({ command: "npm install motion", storageKey: false });
    tab(root, "pnpm").dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true }));
    flushSync();
    expect(shown(root)).toBe("npm install motion");
    tab(root, "npm").dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowLeft", bubbles: true }));
    flushSync();
    expect(shown(root)).toBe("pnpm add motion");
    tab(root, "pnpm").dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowLeft", bubbles: true }));
    flushSync();
    expect(shown(root)).toBe("bun add motion");
  });

  it("ignores other keys on tabs", () => {
    const root = render({ command: "npm install motion", storageKey: false });
    tab(root, "pnpm").dispatchEvent(new KeyboardEvent("keydown", { key: "a", bubbles: true }));
    flushSync();
    expect(shown(root)).toBe("pnpm add motion");
  });

  it("renders a copy button", () => {
    const root = render({ command: "npm install motion", storageKey: false });
    expect(root.querySelector("[aria-label='Copy command']")).not.toBeNull();
  });

  it("keeps two snippets with the same key in step", () => {
    const first = render({ command: "npm install motion", storageKey: "pm-shared" });
    const second = document.createElement("div");
    document.body.appendChild(second);
    const other = mount(Harness, {
      target: second,
      props: { command: "npm install -D vitest", storageKey: "pm-shared" } as never
    });
    flushSync();
    tab(first, "bun").click();
    flushSync();
    expect(shown(first)).toBe("bun add motion");
    expect(shown(second)).toBe("bun add -d vitest");
    unmount(other);
    second.remove();
  });
});
