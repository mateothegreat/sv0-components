import { afterEach, describe, expect, it } from "vitest";
import { flushSync, mount, unmount } from "svelte";
import { SwatchPicker, type Swatch } from "./index";
import Harness from "./fixtures/harness.svelte";

const swatches: Swatch[] = [
  { value: "#ef4444", name: "Red" },
  { value: "#3b82f6", name: "Blue" },
  { value: "#22c55e", name: "Green" }
];

describe("SwatchPicker", () => {
  let target: HTMLElement | undefined;
  let instance: ReturnType<typeof mount> | undefined;

  const render = (props: Record<string, unknown>): HTMLElement => {
    target = document.createElement("div");
    document.body.appendChild(target);
    instance = mount(Harness, { target, props: props as never });
    flushSync();
    return target;
  };

  const radio = (root: HTMLElement, name: string) =>
    root.querySelector(`[role='radio'][aria-label='${name}']`) as HTMLButtonElement;

  const shown = (root: HTMLElement) => root.querySelector("output")?.textContent;

  const key = (el: HTMLElement, k: string) => {
    el.dispatchEvent(new KeyboardEvent("keydown", { key: k, bubbles: true }));
    flushSync();
  };

  afterEach(() => {
    if (instance) unmount(instance);
    instance = undefined;
    target?.remove();
    target = undefined;
  });

  it("renders one radio per swatch in a labelled radiogroup", () => {
    const root = render({ swatches });
    const group = root.querySelector("[role='radiogroup']");
    expect(group?.getAttribute("aria-label")).toBe("Label colour");
    expect(root.querySelectorAll("[role='radio']")).toHaveLength(3);
  });

  it("selects the first swatch when no value is given", () => {
    const root = render({ swatches });
    expect(shown(root)).toBe("#ef4444");
    expect(radio(root, "Red").getAttribute("aria-checked")).toBe("true");
    expect(radio(root, "Red").querySelector("svg")).not.toBeNull();
  });

  it("selects the swatch matching value, ignoring case", () => {
    const root = render({ swatches, value: "#3B82F6" });
    expect(radio(root, "Blue").getAttribute("aria-checked")).toBe("true");
    expect(radio(root, "Red").getAttribute("aria-checked")).toBe("false");
  });

  it("updates the value and reports it when a swatch is clicked", () => {
    const picked: string[] = [];
    const root = render({ swatches, onValueChange: (v: string) => picked.push(v) });
    radio(root, "Green").click();
    flushSync();
    expect(shown(root)).toBe("#22c55e");
    expect(radio(root, "Green").getAttribute("aria-checked")).toBe("true");
    expect(picked).toEqual(["#22c55e"]);
  });

  it("moves with the arrow keys and wraps", () => {
    const root = render({ swatches });
    key(radio(root, "Red"), "ArrowRight");
    expect(shown(root)).toBe("#3b82f6");
    key(radio(root, "Blue"), "ArrowDown");
    expect(shown(root)).toBe("#22c55e");
    key(radio(root, "Green"), "ArrowRight");
    expect(shown(root)).toBe("#ef4444");
    key(radio(root, "Red"), "ArrowLeft");
    expect(shown(root)).toBe("#22c55e");
    key(radio(root, "Green"), "ArrowUp");
    expect(shown(root)).toBe("#3b82f6");
  });

  it("ignores other keys", () => {
    const root = render({ swatches });
    key(radio(root, "Red"), "a");
    expect(shown(root)).toBe("#ef4444");
  });

  it("uses roving tabindex so only the selected swatch is in the tab order", () => {
    const root = render({ swatches, value: "#3b82f6" });
    expect(radio(root, "Blue").tabIndex).toBe(0);
    expect(radio(root, "Red").tabIndex).toBe(-1);
  });

  it("does not show a custom input unless allowCustom is set", () => {
    const root = render({ swatches });
    expect(root.querySelector("input[type='color']")).toBeNull();
  });

  it("shows a custom colour input when allowCustom is set and reports custom picks", () => {
    const picked: string[] = [];
    const root = render({ swatches, allowCustom: true, value: "#123456", onValueChange: (v: string) => picked.push(v) });
    const input = root.querySelector("input[type='color']") as HTMLInputElement;
    expect(input).not.toBeNull();
    expect(input.value).toBe("#123456");
    input.value = "#abcdef";
    input.dispatchEvent(new Event("input", { bubbles: true }));
    flushSync();
    expect(shown(root)).toBe("#abcdef");
    expect(picked).toEqual(["#abcdef"]);
  });

  it("treats a value outside the swatches as custom when allowCustom is set", () => {
    const root = render({ swatches, allowCustom: true, value: "#123456" });
    expect(shown(root)).toBe("#123456");
    expect(root.querySelector("label[title='Custom colour'] svg")).not.toBeNull();
    expect(radio(root, "Red").getAttribute("aria-checked")).toBe("false");
  });

  it("exports SwatchPicker", () => {
    expect(SwatchPicker).toBeTypeOf("function");
  });
});
