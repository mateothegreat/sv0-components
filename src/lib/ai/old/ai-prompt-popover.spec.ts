import { flushSync, mount, tick, unmount } from "svelte";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import AiPromptPopover from "./ai-prompt-popover.svelte";

const enc = new TextEncoder();

async function flushAll(ticks = 8): Promise<void> {
  for (let i = 0; i < ticks; i++) {
    await Promise.resolve();
  }
  await tick();
  flushSync();
}

function createControlledStream() {
  let controller!: ReadableStreamDefaultController<Uint8Array>;
  let cancelled = false;
  const stream = new ReadableStream<Uint8Array>({
    start(c) {
      controller = c;
    },
    cancel() {
      cancelled = true;
    }
  });
  return {
    stream,
    push: (text: string) => controller.enqueue(enc.encode(text)),
    close: () => controller.close(),
    wasCancelled: () => cancelled
  };
}

describe("AiPromptPopover", () => {
  let host: HTMLDivElement;
  let mounted: ReturnType<typeof mount> | null = null;

  beforeEach(() => {
    host = document.createElement("div");
    document.body.appendChild(host);
  });

  afterEach(() => {
    if (mounted) {
      unmount(mounted);
      mounted = null;
    }
    host.remove();
    vi.restoreAllMocks();
  });

  it("opens from the AI star icon button, submits prompt to the LLM, streams output, and applies result", async () => {
    const ctrl = createControlledStream();
    const fetchFn = vi.fn<typeof fetch>(
      async () =>
        new Response(ctrl.stream, {
          status: 200,
          headers: { "Content-Type": "text/event-stream; charset=utf-8" }
        })
    );
    const onapply = vi.fn();

    mounted = mount(AiPromptPopover, {
      target: host,
      props: {
        text: "Verbose source paragraph.",
        onapply,
        fetchFn
      }
    });
    await flushAll();

    // Closed initially; AI star icon trigger button is visible.
    const trigger = host.querySelector<HTMLButtonElement>('[data-slot="ai-trigger-button"]')!;
    expect(trigger).toBeTruthy();
    expect(document.querySelector('[data-slot="ai-prompt-popover"]')).toBeNull();

    // Click AI star icon button to open popup.
    trigger.click();
    await flushAll();

    const popover = document.querySelector<HTMLElement>('[data-slot="ai-prompt-popover"]')!;
    expect(popover).toBeTruthy();

    const input = popover.querySelector<HTMLInputElement>('input[aria-label="AI prompt"]')!;
    input.value = "Make this punchier";
    input.dispatchEvent(new Event("input", { bubbles: true }));
    await flushAll();

    const submitBtn = popover.querySelector<HTMLButtonElement>('button[type="submit"]')!;
    expect(submitBtn.disabled).toBe(false);
    submitBtn.click();
    await flushAll();

    expect(fetchFn).toHaveBeenCalledTimes(1);
    const [, init] = fetchFn.mock.calls[0];
    expect(JSON.parse(String(init?.body))).toEqual({
      text: "Verbose source paragraph.",
      instruction: "Make this punchier"
    });

    ctrl.push('event: delta\ndata: {"text":"Punchy "}\n\n');
    await flushAll();
    expect(document.querySelector("[data-ai-popover-output]")?.textContent).toBe("Punchy ");

    ctrl.push('event: delta\ndata: {"text":"copy."}\n\nevent: done\ndata: {"finishReason":"completed"}\n\n');
    ctrl.close();
    await flushAll();

    expect(document.querySelector("[data-ai-popover-status]")?.textContent?.trim()).toBe("completed");

    const applyBtn = Array.from(popover.querySelectorAll("button")).find((b) => b.textContent?.trim() === "Apply")!;
    applyBtn.click();
    await flushAll();

    expect(onapply).toHaveBeenCalledWith("Punchy copy.");
  });

  it("supports standalone prompt submission when no source text is provided and stops on cancel", async () => {
    const ctrl = createControlledStream();
    let capturedSignal: AbortSignal | undefined;
    const fetchFn = vi.fn<typeof fetch>(async (_url, init) => {
      capturedSignal = init?.signal ?? undefined;
      return new Response(ctrl.stream, {
        status: 200,
        headers: { "Content-Type": "text/event-stream" }
      });
    });

    mounted = mount(AiPromptPopover, {
      target: host,
      props: {
        open: true,
        fetchFn
      }
    });
    await flushAll();

    const popover = document.querySelector<HTMLElement>('[data-slot="ai-prompt-popover"]')!;
    const input = popover.querySelector<HTMLInputElement>('input[aria-label="AI prompt"]')!;
    input.value = "Suggest 3 autumn soup ideas";
    input.dispatchEvent(new Event("input", { bubbles: true }));
    await flushAll();

    popover.querySelector<HTMLButtonElement>('button[type="submit"]')!.click();
    await flushAll();

    expect(fetchFn).toHaveBeenCalledTimes(1);
    const [, init] = fetchFn.mock.calls[0];
    expect(JSON.parse(String(init?.body))).toEqual({
      text: "Suggest 3 autumn soup ideas",
      instruction: "Respond clearly and concisely to the user's request."
    });

    ctrl.push('event: delta\ndata: {"text":"1. Butternut squash"}\n\n');
    await flushAll();

    const stopBtn = popover.querySelector<HTMLButtonElement>('button[aria-label="Cancel generation"]')!;
    stopBtn.click();
    await flushAll();

    expect(capturedSignal?.aborted).toBe(true);
    expect(ctrl.wasCancelled()).toBe(true);
    expect(document.querySelector("[data-ai-popover-status]")?.textContent?.trim()).toBe("cancelled");
    expect(document.querySelector("[data-ai-popover-output]")?.textContent).toBe("1. Butternut squash");
  });

  it("reads from value prop and exposes Apply even without onapply", async () => {
    const ctrl = createControlledStream();
    const fetchFn = vi.fn<typeof fetch>(
      async () =>
        new Response(ctrl.stream, {
          status: 200,
          headers: { "Content-Type": "text/event-stream" }
        })
    );

    mounted = mount(AiPromptPopover, {
      target: host,
      props: {
        value: "Initial edra text",
        open: true,
        fetchFn
      }
    });
    await flushAll();

    const popover = document.querySelector<HTMLElement>('[data-slot="ai-prompt-popover"]')!;
    const input = popover.querySelector<HTMLInputElement>('input[aria-label="AI prompt"]')!;
    input.value = "Shorten";
    input.dispatchEvent(new Event("input", { bubbles: true }));
    await flushAll();

    popover.querySelector<HTMLButtonElement>('button[type="submit"]')!.click();
    await flushAll();

    const [, init] = fetchFn.mock.calls[0];
    expect(JSON.parse(String(init?.body))).toEqual({
      text: "Initial edra text",
      instruction: "Shorten"
    });

    ctrl.push('event: delta\ndata: {"text":"Short text"}\n\nevent: done\ndata: {"finishReason":"completed"}\n\n');
    ctrl.close();
    await flushAll();

    const applyBtn = Array.from(popover.querySelectorAll("button")).find((b) => b.textContent?.trim() === "Apply");
    expect(applyBtn).toBeTruthy();
    expect(applyBtn!.disabled).toBe(false);
  });

  it("resets prompt, previous output, and status when reopened", async () => {
    const ctrl1 = createControlledStream();
    const ctrl2 = createControlledStream();
    let call = 0;
    const fetchFn = vi.fn<typeof fetch>(async () => {
      call += 1;
      const stream = call === 1 ? ctrl1.stream : ctrl2.stream;
      return new Response(stream, {
        status: 200,
        headers: { "Content-Type": "text/event-stream" }
      });
    });

    mounted = mount(AiPromptPopover, {
      target: host,
      props: {
        text: "Draft paragraph",
        onapply: vi.fn(),
        fetchFn
      }
    });
    await flushAll();

    const trigger = host.querySelector<HTMLButtonElement>('[data-slot="ai-trigger-button"]')!;
    trigger.click();
    await flushAll();

    let popover = document.querySelector<HTMLElement>('[data-slot="ai-prompt-popover"]')!;
    let input = popover.querySelector<HTMLInputElement>('input[aria-label="AI prompt"]')!;
    input.value = "First instruction";
    input.dispatchEvent(new Event("input", { bubbles: true }));
    await flushAll();

    popover.querySelector<HTMLButtonElement>('button[type="submit"]')!.click();
    await flushAll();

    ctrl1.push('event: delta\ndata: {"text":"First result"}\n\nevent: done\ndata: {"finishReason":"completed"}\n\n');
    ctrl1.close();
    await flushAll();

    expect(document.querySelector("[data-ai-popover-output]")?.textContent).toBe("First result");

    // Close and reopen via trigger button.
    popover.querySelector<HTMLButtonElement>('button[aria-label="Close AI popup"]')!.click();
    await flushAll();
    expect(popover.getAttribute("data-state")).toBe("closed");

    trigger.click();
    await flushAll();

    popover = document.querySelector<HTMLElement>('[data-slot="ai-prompt-popover"]')!;
    expect(popover.getAttribute("data-state")).toBe("open");
    input = popover.querySelector<HTMLInputElement>('input[aria-label="AI prompt"]')!;
    expect(input.value).toBe("");
    expect(document.querySelector("[data-ai-popover-output]")).toBeNull();
    expect(document.querySelector("[data-ai-popover-status]")).toBeNull();
    expect(popover.querySelector<HTMLButtonElement>('button[type="submit"]')!.disabled).toBe(true);
  });

  it("sends background corpus alongside text and keeps the prompt input", async () => {
    const ctrl = createControlledStream();
    const fetchFn = vi.fn<typeof fetch>(
      async () =>
        new Response(ctrl.stream, {
          status: 200,
          headers: { "Content-Type": "text/event-stream" }
        })
    );
    const onapply = vi.fn();

    mounted = mount(AiPromptPopover, {
      target: host,
      props: {
        text: "",
        corpus: "Full article about caramelizing onions slowly over low heat.",
        open: true,
        onapply,
        fetchFn
      }
    });
    await flushAll();

    const popover = document.querySelector<HTMLElement>('[data-slot="ai-prompt-popover"]')!;
    const input = popover.querySelector<HTMLInputElement>('input[aria-label="AI prompt"]')!;
    input.value = "Write a concise excerpt";
    input.dispatchEvent(new Event("input", { bubbles: true }));
    await flushAll();

    popover.querySelector<HTMLButtonElement>('button[type="submit"]')!.click();
    await flushAll();

    expect(fetchFn).toHaveBeenCalledTimes(1);
    const [, init] = fetchFn.mock.calls[0];
    expect(JSON.parse(String(init?.body))).toEqual({
      text: "",
      instruction: "Write a concise excerpt",
      corpus: "Full article about caramelizing onions slowly over low heat."
    });

    ctrl.push('event: delta\ndata: {"text":"Deeply sweet caramelized onions take patience."}\n\nevent: done\ndata: {"finishReason":"completed"}\n\n');
    ctrl.close();
    await flushAll();

    // Prompt input remains populated for follow-up tweaks.
    expect(input.value).toBe("Write a concise excerpt");
    expect(document.querySelector("[data-ai-popover-output]")?.textContent).toBe("Deeply sweet caramelized onions take patience.");
  });

  it("renders default quick action buttons when actions prop is omitted and submits clicked action", async () => {
    const ctrl = createControlledStream();
    const fetchFn = vi.fn<typeof fetch>(
      async () =>
        new Response(ctrl.stream, {
          status: 200,
          headers: { "Content-Type": "text/event-stream" }
        })
    );

    mounted = mount(AiPromptPopover, {
      target: host,
      props: {
        text: "Verbose source paragraph.",
        open: true,
        fetchFn
      }
    });
    await flushAll();

    const actionsContainer = document.querySelector<HTMLElement>("[data-ai-popover-actions]")!;
    expect(actionsContainer).toBeTruthy();
    const labels = Array.from(actionsContainer.querySelectorAll("button")).map((b) => b.textContent?.trim());
    expect(labels).toEqual(["Make clearer", "Shorten", "More engaging"]);

    const shortenBtn = Array.from(actionsContainer.querySelectorAll("button")).find((b) => b.textContent?.trim() === "Shorten")!;
    shortenBtn.click();
    await flushAll();

    expect(fetchFn).toHaveBeenCalledTimes(1);
    const [, init] = fetchFn.mock.calls[0];
    expect(JSON.parse(String(init?.body))).toEqual({
      text: "Verbose source paragraph.",
      instruction: "Shorten"
    });
    expect(document.querySelector<HTMLInputElement>('input[aria-label="AI prompt"]')?.value).toBe("");
  });

  it("combines non-empty input with action prompt property without overwriting input and auto-scrolls while streaming", async () => {
    const ctrl = createControlledStream();
    const fetchFn = vi.fn<typeof fetch>(
      async () =>
        new Response(ctrl.stream, {
          status: 200,
          headers: { "Content-Type": "text/event-stream" }
        })
    );

    mounted = mount(AiPromptPopover, {
      target: host,
      props: {
        text: "Draft content.",
        actions: [{ label: "Write post", prompt: "You are a food writer." }, "Shorten"],
        open: true,
        fetchFn
      }
    });
    await flushAll();

    const popover = document.querySelector<HTMLElement>('[data-slot="ai-prompt-popover"]')!;
    const input = popover.querySelector<HTMLInputElement>('input[aria-label="AI prompt"]')!;
    input.value = "Caramelized onions";
    input.dispatchEvent(new Event("input", { bubbles: true }));
    await flushAll();

    const writeBtn = Array.from(popover.querySelectorAll("button")).find((b) => b.textContent?.trim() === "Write post")!;
    writeBtn.click();
    await flushAll();

    const [, init1] = fetchFn.mock.calls[0];
    expect(JSON.parse(String(init1?.body))).toEqual({
      text: "Draft content.",
      instruction: "You are a food writer.\n\nCaramelized onions"
    });
    // Input keeps user text instead of receiving action prompt.
    expect(input.value).toBe("Caramelized onions");

    const output = document.querySelector<HTMLElement>("[data-ai-popover-output]")!;
    Object.defineProperty(output, "scrollHeight", { configurable: true, value: 420 });

    ctrl.push('event: delta\ndata: {"text":"Line 1\\nLine 2\\n"}\n\n');
    await flushAll();
    expect(output.scrollTop).toBe(420);

    Object.defineProperty(output, "scrollHeight", { configurable: true, value: 680 });
    ctrl.push('event: delta\ndata: {"text":"Line 3"}\n\nevent: done\ndata: {"finishReason":"completed"}\n\n');
    ctrl.close();
    await flushAll();
    expect(output.scrollTop).toBe(680);

    // String action without prompt property sends label only and keeps input intact.
    const shortenBtn = Array.from(popover.querySelectorAll("button")).find((b) => b.textContent?.trim() === "Shorten")!;
    shortenBtn.click();
    await flushAll();

    const [, init2] = fetchFn.mock.calls[1];
    expect(JSON.parse(String(init2?.body))).toEqual({
      text: "Draft content.",
      instruction: "Shorten"
    });
    expect(input.value).toBe("Caramelized onions");
  });

  it("supports custom actions (string or label+prompt) and hides actions when empty array passed", async () => {
    const ctrl = createControlledStream();
    const fetchFn = vi.fn<typeof fetch>(
      async () =>
        new Response(ctrl.stream, {
          status: 200,
          headers: { "Content-Type": "text/event-stream" }
        })
    );

    mounted = mount(AiPromptPopover, {
      target: host,
      props: {
        text: "Draft content.",
        actions: ["Fix grammar", { label: "TL;DR", prompt: "Summarize into one short sentence." }],
        open: true,
        fetchFn
      }
    });
    await flushAll();

    const actionsContainer = document.querySelector<HTMLElement>("[data-ai-popover-actions]")!;
    const labels = Array.from(actionsContainer.querySelectorAll("button")).map((b) => b.textContent?.trim());
    expect(labels).toEqual(["Fix grammar", "TL;DR"]);

    const tldrBtn = Array.from(actionsContainer.querySelectorAll("button")).find((b) => b.textContent?.trim() === "TL;DR")!;
    tldrBtn.click();
    await flushAll();

    const [, init] = fetchFn.mock.calls[0];
    expect(JSON.parse(String(init?.body))).toEqual({
      text: "Draft content.",
      instruction: "Summarize into one short sentence."
    });

    unmount(mounted);
    mounted = mount(AiPromptPopover, {
      target: host,
      props: {
        text: "Draft content.",
        actions: [],
        open: true,
        fetchFn
      }
    });
    await flushAll();

    expect(document.querySelector("[data-ai-popover-actions]")).toBeNull();
  });

  it("requests HTML format, strips code fences and unsafe markup, renders sanitized preview, and applies clean HTML", async () => {
    const ctrl = createControlledStream();
    const fetchFn = vi.fn<typeof fetch>(
      async () =>
        new Response(ctrl.stream, {
          status: 200,
          headers: { "Content-Type": "text/event-stream" }
        })
    );
    const onapply = vi.fn();

    mounted = mount(AiPromptPopover, {
      target: host,
      props: {
        text: "<p>Old content.</p>",
        format: "html",
        open: true,
        onapply,
        fetchFn
      }
    });
    await flushAll();

    const popover = document.querySelector<HTMLElement>('[data-slot="ai-prompt-popover"]')!;
    const input = popover.querySelector<HTMLInputElement>('input[aria-label="AI prompt"]')!;
    input.value = "Make clearer";
    input.dispatchEvent(new Event("input", { bubbles: true }));
    await flushAll();

    popover.querySelector<HTMLButtonElement>('button[type="submit"]')!.click();
    await flushAll();

    const [, init] = fetchFn.mock.calls[0];
    expect(JSON.parse(String(init?.body))).toEqual({
      text: "<p>Old content.</p>",
      instruction: "Make clearer",
      format: "html"
    });

    ctrl.push('event: delta\ndata: {"text":"```html\\n<p><strong>Clear</strong> content.</p><script>bad()</script>\\n```"}\n\nevent: done\ndata: {"finishReason":"completed"}\n\n');
    ctrl.close();
    await flushAll();

    const preview = document.querySelector("[data-ai-popover-output]")!;
    expect(preview.tagName).toBe("DIV");
    expect(preview.querySelector("strong")?.textContent).toBe("Clear");
    expect(preview.querySelector("script")).toBeNull();

    const applyBtn = Array.from(popover.querySelectorAll("button")).find((b) => b.textContent?.trim() === "Apply")!;
    applyBtn.click();
    await flushAll();

    expect(onapply).toHaveBeenCalledWith("<p><strong>Clear</strong> content.</p>");
  });

  it("shows tags output as pills while streaming instead of raw text", async () => {
    const ctrl = createControlledStream();
    const fetchFn = vi.fn<typeof fetch>(
      async () =>
        new Response(ctrl.stream, {
          status: 200,
          headers: { "Content-Type": "text/event-stream" }
        })
    );
    const onapply = vi.fn();

    mounted = mount(AiPromptPopover, {
      target: host,
      props: {
        text: "",
        format: "tags",
        template: "tags",
        actions: [{ label: "Generate tags", template: "tags" }],
        open: true,
        onapply,
        fetchFn
      }
    });
    await flushAll();

    const popover = document.querySelector<HTMLElement>('[data-slot="ai-prompt-popover"]')!;
    const readPills = () => Array.from(popover.querySelectorAll("[data-ai-popover-output] [data-tag-item]")).map((el) => el.textContent?.trim());

    Array.from(popover.querySelectorAll("button"))
      .find((b) => b.textContent?.trim() === "Generate tags")!
      .click();
    await flushAll();

    // "tags" only changes how the result is displayed, so it is not sent as a format to the server.
    expect(JSON.parse(String(fetchFn.mock.calls[0][1]?.body))).toEqual({ text: "", template: "tags" });
    const readThinking = () => popover.querySelector("[data-ai-popover-thinking]")?.textContent?.trim();
    expect(readThinking()).toBe("Thinking…");

    // The thinking indicator stays while text is streaming in.
    ctrl.push('event: delta\ndata: {"text":"{\\"tags\\": [\\"fish\\", \\"poa"}\n\n');
    await flushAll();
    expect(readPills()).toEqual(["fish"]);
    expect(readThinking()).toBe("Thinking…");

    ctrl.push('event: delta\ndata: {"text":"ched\\", \\"pan-fried\\"], \\"new_tags\\": []}"}\n\nevent: done\ndata: {"finishReason":"completed"}\n\n');
    ctrl.close();
    await flushAll();

    expect(readPills()).toEqual(["fish", "poached", "pan-fried"]);
    // It goes away once the reply is complete.
    expect(readThinking()).toBeUndefined();
    expect(popover.querySelector("pre[data-ai-popover-output]")).toBeNull();

    // Tags removed from the pills are left out of Copy and Apply.
    popover.querySelector<HTMLButtonElement>('button[aria-label="Remove tag poached"]')!.click();
    await flushAll();
    expect(readPills()).toEqual(["fish", "pan-fried"]);

    const writeText = vi.fn<(text: string) => Promise<void>>().mockResolvedValue(undefined);
    Object.defineProperty(navigator, "clipboard", { configurable: true, value: { writeText } });
    Array.from(popover.querySelectorAll("button"))
      .find((b) => b.textContent?.trim() === "Copy")!
      .click();
    await flushAll();
    delete (navigator as { clipboard?: unknown }).clipboard;
    expect(writeText).toHaveBeenCalledWith("fish, pan-fried");

    Array.from(popover.querySelectorAll("button"))
      .find((b) => b.textContent?.trim() === "Apply")!
      .click();
    await flushAll();
    expect(onapply).toHaveBeenCalledWith("fish, pan-fried");
  });

  it("hides Copy and Apply for tags once every pill is removed until the next generation", async () => {
    let ctrl = createControlledStream();
    const fetchFn = vi.fn<typeof fetch>(async () => {
      ctrl = createControlledStream();
      return new Response(ctrl.stream, {
        status: 200,
        headers: { "Content-Type": "text/event-stream" }
      });
    });
    const onapply = vi.fn();

    mounted = mount(AiPromptPopover, {
      target: host,
      props: {
        text: "",
        format: "tags",
        template: "tags",
        actions: [{ label: "Generate tags", template: "tags" }],
        open: true,
        onapply,
        fetchFn
      }
    });
    await flushAll();

    const popover = document.querySelector<HTMLElement>('[data-slot="ai-prompt-popover"]')!;
    const buttonLabels = () => Array.from(popover.querySelectorAll("button")).map((b) => b.textContent?.trim());

    Array.from(popover.querySelectorAll("button"))
      .find((b) => b.textContent?.trim() === "Generate tags")!
      .click();
    await flushAll();
    ctrl.push('event: delta\ndata: {"text":"[\\"fish\\"]"}\n\nevent: done\ndata: {"finishReason":"completed"}\n\n');
    ctrl.close();
    await flushAll();

    popover.querySelector<HTMLButtonElement>('button[aria-label="Remove tag fish"]')!.click();
    await flushAll();

    expect(popover.querySelector("[data-tag-item]")).toBeNull();
    expect(popover.querySelector("[data-ai-popover-output]")?.textContent?.trim()).toBe("No tags to apply.");
    expect(buttonLabels()).not.toContain("Apply");

    // A new generation starts with a clean set of pills.
    Array.from(popover.querySelectorAll("button"))
      .find((b) => b.textContent?.trim() === "Generate tags")!
      .click();
    await flushAll();
    ctrl.push('event: delta\ndata: {"text":"[\\"fish\\"]"}\n\nevent: done\ndata: {"finishReason":"completed"}\n\n');
    ctrl.close();
    await flushAll();

    expect(popover.querySelector("[data-tag-item]")?.textContent?.trim()).toBe("fish");
    expect(onapply).not.toHaveBeenCalled();
  });

  it("sends named inputs alongside templated prompt for inference-side substitution", async () => {
    const ctrl = createControlledStream();
    const fetchFn = vi.fn<typeof fetch>(
      async () =>
        new Response(ctrl.stream, {
          status: 200,
          headers: { "Content-Type": "text/event-stream" }
        })
    );

    mounted = mount(AiPromptPopover, {
      target: host,
      props: {
        text: "Draft.",
        inputs: {
          TOPIC: "Why Your Fried Food Is Greasy",
          post: {
            title: "Why Your Fried Food Is Greasy",
            category: "troubleshooting",
            tags: ["frying", "oil", "temperature"]
          }
        },
        actions: [
          {
            label: "Templated post",
            prompt: "Write about {{post.title}} ({{post.category}}) tagged {{post.tags}} focusing on {{input}}."
          }
        ],
        open: true,
        fetchFn
      }
    });
    await flushAll();

    const popover = document.querySelector<HTMLElement>('[data-slot="ai-prompt-popover"]')!;
    const input = popover.querySelector<HTMLInputElement>('input[aria-label="AI prompt"]')!;
    input.value = "oil temperature";
    input.dispatchEvent(new Event("input", { bubbles: true }));
    await flushAll();

    const btn = Array.from(popover.querySelectorAll("button")).find((b) => b.textContent?.trim() === "Templated post")!;
    btn.click();
    await flushAll();

    const [, init] = fetchFn.mock.calls[0];
    expect(JSON.parse(String(init?.body))).toEqual({
      text: "Draft.",
      instruction: "Write about {{post.title}} ({{post.category}}) tagged {{post.tags}} focusing on {{input}}.",
      inputs: {
        input: "oil temperature",
        TOPIC: "Why Your Fried Food Is Greasy",
        post: {
          title: "Why Your Fried Food Is Greasy",
          category: "troubleshooting",
          tags: ["frying", "oil", "temperature"]
        }
      }
    });
  });

  it("sends template key, inputs, and optional user prompt when action uses hardcoded backend template", async () => {
    const ctrl = createControlledStream();
    const fetchFn = vi.fn<typeof fetch>(
      async () =>
        new Response(ctrl.stream, {
          status: 200,
          headers: { "Content-Type": "text/event-stream" }
        })
    );

    mounted = mount(AiPromptPopover, {
      target: host,
      props: {
        text: "",
        format: "html",
        inputs: {
          title: "Why Your Fried Food Is Greasy",
          topic: "Why Your Fried Food Is Greasy",
          tags: "frying, oil, temperature"
        },
        actions: [{ label: "Generate a blog post", template: "blogPost" }],
        open: true,
        fetchFn
      }
    });
    await flushAll();

    const popover = document.querySelector<HTMLElement>('[data-slot="ai-prompt-popover"]')!;
    const btn = Array.from(popover.querySelectorAll("button")).find((b) => b.textContent?.trim() === "Generate a blog post")!;
    btn.click();
    await flushAll();

    const [, init1] = fetchFn.mock.calls[0];
    expect(JSON.parse(String(init1?.body))).toEqual({
      text: "",
      format: "html",
      template: "blogPost",
      inputs: {
        title: "Why Your Fried Food Is Greasy",
        topic: "Why Your Fried Food Is Greasy",
        tags: "frying, oil, temperature"
      }
    });

    ctrl.push('event: done\ndata: {"finishReason":"completed"}\n\n');
    ctrl.close();
    await flushAll();

    const input = popover.querySelector<HTMLInputElement>('input[aria-label="AI prompt"]')!;
    input.value = "Focus on shallow frying.";
    input.dispatchEvent(new Event("input", { bubbles: true }));
    await flushAll();

    btn.click();
    await flushAll();

    const [, init2] = fetchFn.mock.calls[1];
    expect(JSON.parse(String(init2?.body))).toEqual({
      text: "",
      format: "html",
      template: "blogPost",
      prompt: "Focus on shallow frying.",
      inputs: {
        title: "Why Your Fried Food Is Greasy",
        topic: "Why Your Fried Food Is Greasy",
        tags: "frying, oil, temperature"
      }
    });
  });
});
