import { afterEach, describe, expect, it } from "vitest";
import { flushSync, mount, unmount } from "svelte";
import { Arena, ArenaHandler, ArenaManager, simulatedRunner } from "./index";
import type { ModelOption } from "../model-picker/types";
import Fixture from "./fixtures/arena.svelte";

const quick = (label: string, id = label) =>
  new ArenaHandler({ id, label, run: simulatedRunner(`${label} says hello there`, { delayMs: 1 }) });

describe("simulatedRunner", () => {
  it("streams the text in chunks and stops when aborted", async () => {
    const controller = new AbortController();
    const chunks: string[] = [];
    for await (const chunk of simulatedRunner("one two three four five", { wordsPerChunk: 2, delayMs: 1 })("p", controller.signal)) {
      chunks.push(chunk);
    }
    expect(chunks.join("").trim()).toBe("one two three four five");
    expect(chunks).toHaveLength(3);
  });
});

describe("ArenaHandler", () => {
  it("streams output, records first token time, and finishes done", async () => {
    const handler = quick("Solo");
    await handler.start("hi");
    expect(handler.status).toBe("done");
    expect(handler.output.trim()).toBe("Solo says hello there");
    expect(handler.firstTokenMs).not.toBeNull();
    expect(handler.throughput).not.toBeNull();
  });

  it("reports a failed stream with its message", async () => {
    const handler = new ArenaHandler({
      id: "bad",
      label: "Bad",
      run: simulatedRunner("never all of this text arrives", { delayMs: 1, wordsPerChunk: 1, failAfterChunks: 1 })
    });
    await handler.start("hi");
    expect(handler.status).toBe("failed");
    expect(handler.error).toBe("Simulated stream interrupted.");
  });

  it("cancels a running stream and keeps the partial output", async () => {
    const handler = new ArenaHandler({ id: "slow", label: "Slow", run: simulatedRunner("a b c d e f g h", { delayMs: 20, wordsPerChunk: 1 }) });
    const running = handler.start("hi");
    await new Promise((r) => setTimeout(r, 30));
    handler.cancel();
    await running;
    expect(handler.status).toBe("cancelled");
    expect(handler.output.length).toBeGreaterThan(0);
    expect(handler.output.trim()).not.toBe("a b c d e f g h");
  });

  it("retries the last prompt", async () => {
    const handler = quick("Again");
    await handler.start("hi");
    await handler.retry();
    expect(handler.status).toBe("done");
    expect(handler.output.trim()).toBe("Again says hello there");
  });
});

describe("ArenaManager", () => {
  it("runs one model or many with the same prompt", async () => {
    const one = new ArenaManager([quick("One")]);
    one.prompt = "hello";
    await one.runAll();
    expect(one.round).toBe(1);
    expect(one.handlers[0]!.status).toBe("done");

    const many = new ArenaManager([quick("A"), quick("B"), quick("C")]);
    await many.runAll("same prompt");
    expect(many.handlers.map((h) => h.status)).toEqual(["done", "done", "done"]);
  });

  it("adds and removes models, ignoring duplicate ids", () => {
    const m = new ArenaManager();
    m.add(quick("A", "a"));
    m.add(quick("A dup", "a"));
    m.add(quick("B", "b"));
    expect(m.handlers).toHaveLength(2);
    m.remove("a");
    expect(m.handlers.map((h) => h.id)).toEqual(["b"]);
  });

  it("runs a model added after a round on the current prompt", async () => {
    const m = new ArenaManager([quick("A")]);
    await m.runAll("compare this");
    m.add(quick("New", "new"));
    const added = m.handlers.find((h) => h.id === "new")!;
    expect(added.status).toBe("running");
    await added.start("compare this");
    expect(added.status).toBe("done");
    expect(added.output.trim()).toBe("New says hello there");
  });

  it("leaves a model added before the first round idle", () => {
    const m = new ArenaManager([quick("A")]);
    m.prompt = "ready";
    m.add(quick("Later", "later"));
    expect(m.handlers.find((h) => h.id === "later")!.status).toBe("idle");
  });

  it("does not run without a prompt or models", async () => {
    const m = new ArenaManager([quick("A")]);
    expect(m.canRun).toBe(false);
    await m.runAll("   ");
    expect(m.round).toBe(0);
  });

  it("clears the vote when a new round starts", async () => {
    const m = new ArenaManager([quick("A")]);
    await m.runAll("one");
    m.castVote("A");
    await m.runAll("two");
    expect(m.vote).toBeNull();
    expect(m.round).toBe(2);
  });
});

describe("switching a pane's model", () => {
  const models: ModelOption[] = [
    { id: "sonnet", name: "Claude Sonnet 5.5" },
    { id: "gpt", name: "GPT-6.1 Sol" }
  ];
  const runnerFor = (model: ModelOption) => simulatedRunner(`${model.name} answers`, { delayMs: 1 });

  it("switchTo changes the model, label and runner, and clears the old answer", async () => {
    const handler = new ArenaHandler({ id: "pane", label: "Claude Sonnet 5.5", modelId: "sonnet", run: runnerFor(models[0]!) });
    await handler.start("hi");
    expect(handler.output.trim()).toBe("Claude Sonnet 5.5 answers");
    handler.switchTo(models[1]!, runnerFor(models[1]!));
    expect(handler.modelId).toBe("gpt");
    expect(handler.label).toBe("GPT-6.1 Sol");
    expect(handler.output).toBe("");
    expect(handler.status).toBe("idle");
    await handler.start("hi");
    expect(handler.output.trim()).toBe("GPT-6.1 Sol answers");
  });

  it("the manager switches a pane by model id using runnerFor", async () => {
    const manager = new ArenaManager([new ArenaHandler({ id: "pane", label: "Claude Sonnet 5.5", modelId: "sonnet", run: runnerFor(models[0]!) })]);
    manager.models = models;
    manager.runnerFor = runnerFor;
    manager.switchModel(manager.handlers[0]!, "gpt");
    expect(manager.handlers[0]!.label).toBe("GPT-6.1 Sol");
  });

  it("reports added and removed models so a bound list can follow", () => {
    const seen: string[][] = [];
    const manager = new ArenaManager([quick("A", "a"), quick("B", "b"), quick("C", "c")]);
    manager.onHandlersChange = (list) => seen.push(list.map((h) => h.id));
    manager.remove("b");
    manager.add(quick("D", "d"));
    expect(seen).toEqual([["a", "c"], ["a", "c", "d"]]);
  });

  it("runs only the remaining models after one is removed", async () => {
    const manager = new ArenaManager([quick("A", "a"), quick("B", "b"), quick("C", "c")]);
    manager.remove("b");
    await manager.runAll("go");
    expect(manager.handlers.map((h) => h.status)).toEqual(["done", "done"]);
  });

  it("ignores an unknown model id", () => {
    const manager = new ArenaManager([new ArenaHandler({ id: "pane", label: "Claude Sonnet 5.5", run: runnerFor(models[0]!) })]);
    manager.models = models;
    manager.runnerFor = runnerFor;
    manager.switchModel(manager.handlers[0]!, "missing");
    expect(manager.handlers[0]!.label).toBe("Claude Sonnet 5.5");
  });
});

describe("Arena components", () => {
  let target: HTMLElement | undefined;
  let instance: ReturnType<typeof mount> | undefined;

  const render = (count: number, delayMs = 1): HTMLElement => {
    target = document.createElement("div");
    document.body.appendChild(target);
    instance = mount(Fixture, { target, props: { count, delayMs } as never });
    flushSync();
    return target;
  };

  afterEach(() => {
    if (instance) unmount(instance);
    instance = undefined;
    target?.remove();
    target = undefined;
  });

  it("renders one pane per model, from one model up to many", () => {
    expect(render(1).querySelectorAll("[data-slot='arena-pane']")).toHaveLength(1);
    target?.remove();
    if (instance) unmount(instance);
    expect(render(3).querySelectorAll("[data-slot='arena-pane']")).toHaveLength(3);
    expect(target?.querySelector("[data-slot='arena-grid']")?.getAttribute("data-count")).toBe("3");
  });

  it("hides the vote bar until a round has finished", () => {
    const root = render(2);
    expect(root.querySelector("[data-slot='arena-votes']")).toBeNull();
  });

  it("is exported with every part", () => {
    for (const part of [Arena.Root, Arena.Prompt, Arena.Grid, Arena.Pane, Arena.Votes, Arena.Modal]) {
      expect(part).toBeTypeOf("function");
    }
  });
});
