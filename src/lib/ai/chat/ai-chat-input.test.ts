import { afterEach, describe, expect, it, vi } from "vitest";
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

  it("renders a select showing the chosen option", () => {
    const root = render({ template: "{{tone}}", variables: [specs[1]!], values: { tone: "warm" } });
    const trigger = root.querySelector("[data-variable='tone'] [role='combobox']") as HTMLElement;
    expect(trigger.textContent?.trim()).toBe("warm");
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

  it("writes select and stepper changes back to bound values", async () => {
    target = document.createElement("div");
    document.body.appendChild(target);
    instance = mount(Prompt, { target });
    flushSync();
    (target.querySelector("[data-variable='tone'] [role='combobox']") as HTMLElement).click();
    flushSync();
    // The dropdown renders after a short transition, so wait for its option before choosing it.
    await vi.waitFor(() => expect(document.querySelector("[role='option'][data-value='formal']")).not.toBeNull());
    (document.querySelector("[role='option'][data-value='formal']") as HTMLElement).click();
    flushSync();
    (target.querySelector("button[aria-label='Increase length']") as HTMLButtonElement).click();
    flushSync();
    expect(target.querySelector("[data-testid='tone']")?.textContent).toBe("formal");
    expect(target.querySelector("[data-testid='length']")?.textContent).toBe("160");
  });

  it("sends the typed message after the rendered template when Enter is pressed", () => {
    const sent: string[] = [];
    const root = render({ template: "To {{who}}.", variables: specs.slice(0, 1), values: { who: "Priya" }, onSend: (t: string) => sent.push(t) });
    const box = root.querySelector("textarea") as HTMLTextAreaElement;
    box.value = "Please keep it short";
    box.dispatchEvent(new Event("input", { bubbles: true }));
    flushSync();
    box.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true, cancelable: true }));
    expect(sent).toEqual(["To Priya.\n\nPlease keep it short"]);
    flushSync();
    expect(box.value).toBe("");
  });

  it("adds a new line with Shift+Enter instead of sending", () => {
    const sent: string[] = [];
    const root = render({ template: "Hi", onSend: (t: string) => sent.push(t) });
    const box = root.querySelector("textarea") as HTMLTextAreaElement;
    box.value = "line";
    box.dispatchEvent(new Event("input", { bubbles: true }));
    flushSync();
    box.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", shiftKey: true, bubbles: true, cancelable: true }));
    expect(sent).toEqual([]);
  });

  it("does not send an empty prompt", () => {
    const sent: string[] = [];
    const root = render({ template: "", onSend: (t: string) => sent.push(t) });
    (Array.from(root.querySelectorAll("button")).find((b) => b.textContent?.trim() === "Send") as HTMLButtonElement).click();
    expect(sent).toEqual([]);
  });
});

describe("token count", () => {
  let target: HTMLElement | undefined;
  let instance: ReturnType<typeof mount> | undefined;

  afterEach(() => {
    if (instance) unmount(instance);
    instance = undefined;
    target?.remove();
    target = undefined;
  });

  const footerText = (root: HTMLElement) => root.querySelector("footer")?.textContent ?? "";

  it("estimates about four characters per token by default", () => {
    target = document.createElement("div");
    document.body.appendChild(target);
    // 40 characters of rendered text -> 10 estimated tokens.
    instance = mount(AIChatInput, { target, props: { template: "x".repeat(40) } as never });
    flushSync();
    expect(footerText(target)).toContain("≈ 10 tokens");
  });

  it("uses the countTokens prop for the footer", () => {
    target = document.createElement("div");
    document.body.appendChild(target);
    const countTokens = (text: string) => text.split(" ").filter(Boolean).length;
    instance = mount(AIChatInput, {
      target,
      props: { template: "one two three four", countTokens } as never
    });
    flushSync();
    expect(footerText(target)).toContain("≈ 4 tokens");
  });

  it("counts the typed message as well as the rendered template", () => {
    target = document.createElement("div");
    document.body.appendChild(target);
    // Counting characters makes the expected total exact: "one two" (7) + blank line (2) + "three four five" (15).
    instance = mount(AIChatInput, {
      target,
      props: { template: "one two", message: "three four five", countTokens: (text: string) => text.length } as never
    });
    flushSync();
    expect(footerText(target)).toContain("≈ 24 tokens");
  });
});

describe("save as new template", () => {
  let target: HTMLElement | undefined;
  let instance: ReturnType<typeof mount> | undefined;

  afterEach(() => {
    if (instance) unmount(instance);
    instance = undefined;
    target?.remove();
    target = undefined;
  });

  it("passes every declared variable, including defaults that were not changed", () => {
    target = document.createElement("div");
    document.body.appendChild(target);
    const saved: Record<string, string | number>[] = [];
    instance = mount(AIChatInput, {
      target,
      props: {
        template: "{{who}} {{tone}} {{len}}",
        variables: specs.slice(0, 1).concat(specs.slice(1, 2), specs.slice(3, 4)),
        values: { who: "Priya" },
        onSaveAsNew: (values: Record<string, string | number>) => saved.push(values)
      } as never
    });
    flushSync();
    (Array.from(target.querySelectorAll("button")).find((b) => b.textContent?.trim() === "Save as new template") as HTMLButtonElement).click();
    expect(saved).toEqual([{ who: "Priya", tone: "warm", len: 150 }]);
  });
});
