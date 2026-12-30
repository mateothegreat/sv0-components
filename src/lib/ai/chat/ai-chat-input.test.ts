import { afterEach, describe, expect, it } from "vitest";
import { flushSync, mount, unmount } from "svelte";
import { AIChatInput, clampNumber, parseTemplate, renderTemplate, stepNumber, valueOf, variableNames } from "./index";
import type { AIVariableSpec } from "./types";
import Prompt from "./fixtures/prompt.svelte";

const specs: AIVariableSpec[] = [
  { name: "who" },
  { name: "tone", type: "select", options: [{ value: "warm" }, { value: "formal", label: "Formal tone" }] },
  { name: "doc", type: "file", files: ["a.md", "b.md"] },
  { name: "len", type: "number", min: 50, max: 400, step: 10, defaultNumber: 150 }
];

describe("template parsing", () => {
  it("splits text and variables in order", () => {
    expect(parseTemplate("Hi {{name}}!")).toEqual([
      { type: "text", text: "Hi " },
      { type: "variable", name: "name" },
      { type: "text", text: "!" }
    ]);
  });

  it("keeps unclosed and empty placeholders as text", () => {
    expect(parseTemplate("open {{ never closed")).toEqual([{ type: "text", text: "open {{ never closed" }]);
    expect(variableNames("{{a}} {{b}} {{a}}")).toEqual(["a", "b"]);
  });
});

describe("values and numbers", () => {
  const len = specs[3]!;
  it("clamps and steps numbers inside their range", () => {
    expect(clampNumber(10, len)).toBe(50);
    expect(stepNumber(len, 150, 1)).toBe(160);
    expect(stepNumber(len, 400, 1)).toBe(400);
  });

  it("uses defaults when nothing is stored", () => {
    expect(valueOf(len, {})).toBe(150);
    expect(valueOf(specs[1]!, {})).toBe("warm");
    expect(renderTemplate("To {{who}}, {{len}} words.", specs, { who: "Priya" })).toBe("To Priya, 150 words.");
  });
});

describe("AIChatInput", () => {
  let target: HTMLElement | undefined;
  let instance: ReturnType<typeof mount> | undefined;

  const render = (props: Record<string, unknown>): HTMLElement => {
    target = document.createElement("div");
    document.body.appendChild(target);
    instance = mount(AIChatInput, { target, props: props as never });
    flushSync();
    return target;
  };

  afterEach(() => {
    if (instance) unmount(instance);
    instance = undefined;
    target?.remove();
    target = undefined;
  });

  it("renders a text chip and the header", () => {
    const root = render({ title: "Demo follow-up", template: "To {{who}}", variables: specs.slice(0, 1), values: { who: "Priya" } });
    expect(root.querySelector("h3")?.textContent).toBe("Demo follow-up");
    expect(root.querySelector("[data-variable='who']")?.textContent).toBe("Priya");
  });

  it("renders a select with its options", () => {
    const root = render({ template: "{{tone}}", variables: [specs[1]!], values: { tone: "warm" } });
    const select = root.querySelector("select[aria-label='tone']") as HTMLSelectElement;
    expect(select.value).toBe("warm");
    expect(Array.from(select.options).map((o) => o.textContent)).toEqual(["warm", "Formal tone"]);
  });

  it("calls the upload handler for a file chip", () => {
    const uploads: string[] = [];
    const root = render({ template: "{{doc}}", variables: [specs[2]!], onUploadFile: (name: string) => uploads.push(name) });
    (root.querySelector("button[aria-label='Upload doc']") as HTMLButtonElement).click();
    expect(uploads).toEqual(["doc"]);
  });

  it("sends the rendered prompt on Send", () => {
    const sent: string[] = [];
    const root = render({ template: "To {{who}}.", variables: specs.slice(0, 1), values: { who: "Priya" }, onSend: (t: string) => sent.push(t) });
    (Array.from(root.querySelectorAll("button")).find((b) => b.textContent?.trim() === "Send") as HTMLButtonElement).click();
    expect(sent).toEqual(["To Priya."]);
  });

  it("writes select and stepper changes back to bound values", () => {
    target = document.createElement("div");
    document.body.appendChild(target);
    instance = mount(Prompt, { target });
    flushSync();
    const select = target.querySelector("select[aria-label='tone']") as HTMLSelectElement;
    select.value = "formal";
    select.dispatchEvent(new Event("change", { bubbles: true }));
    (target.querySelector("button[aria-label='Increase length']") as HTMLButtonElement).click();
    flushSync();
    expect(target.querySelector("[data-testid='tone']")?.textContent).toBe("formal");
    expect(target.querySelector("[data-testid='length']")?.textContent).toBe("160");
  });
});
