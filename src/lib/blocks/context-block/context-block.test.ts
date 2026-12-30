import { afterEach, describe, expect, it } from "vitest";
import { flushSync, mount, unmount } from "svelte";
import { ContextBlock, formatContextTokens } from "./index";
import { ContextBlockState } from "./state.svelte";
import Picker from "./fixtures/picker.svelte";

describe("ContextBlockState", () => {
  const make = (selected: string[] = [], modes: Record<string, "full" | "excerpts"> = {}, extra: Partial<{ limit: number; attached: string[][] }> = {}) => {
    const box = { selected: [...selected], modes: { ...modes } };
    const attached: string[][] = extra.attached ?? [];
    const state = new ContextBlockState({
      items: () => [
        { id: "a", name: "Alpha", type: "file", tokens: 100 },
        { id: "b", name: "Beta", type: "doc", tokens: 300, excerpt: { tokens: 50 } }
      ],
      limit: () => extra.limit ?? 1000,
      reserved: () => ({ label: "System", tokens: 200 }),
      selected: () => box.selected,
      setSelected: (ids) => (box.selected = ids),
      modes: () => box.modes,
      setModes: (m) => (box.modes = m),
      highlightedId: () => null,
      onAttach: () => (ids) => attached.push(ids),
      labels: () => ({ ...{ meterAria: "m", searchPlaceholder: "", searchAria: "", typeFilterAria: "", all: "All", sourcesAria: "", noMatches: "", fullMode: "Full", excerptsMode: "Excerpts", clear: "Clear", attach: "Attach", relevantExcerpts: "", overWindowPrefix: "Over", leftForAnswer: "left", typeLabels: { file: "Files", doc: "Docs", chat: "Chats" } } }),
      formatTokens: () => formatContextTokens
    });
    return { state, box, attached };
  };

  it("adds and removes a selection through the config setter", () => {
    const { state, box } = make();
    state.toggle("a");
    expect(box.selected).toEqual(["a"]);
    state.toggle("a");
    expect(box.selected).toEqual([]);
  });

  it("drops selected ids that are not in the items", () => {
    const { state } = make(["a", "gone"]);
    expect(state.selected).toEqual(["a"]);
  });

  it("uses the excerpt cost in excerpts mode and switches modes", () => {
    const { state } = make(["b"], { b: "excerpts" });
    expect(state.used).toBe(200 + 50);
    state.setMode("b", "full");
    expect(state.used).toBe(200 + 300);
    expect(state.modeOf("b")).toBe("full");
  });

  it("is over the window when the total passes the limit", () => {
    const { state } = make(["b"], {}, { limit: 400 });
    expect(state.over).toBe(true);
    expect(state.domain).toBe(500);
  });

  it("refuses to attach when nothing is picked or the window is over", () => {
    const empty = make([]);
    empty.state.attach();
    expect(empty.attached).toEqual([]);
    const over = make(["b"], {}, { limit: 400 });
    over.state.attach();
    expect(over.attached).toEqual([]);
  });

  it("attaches the picked ids once the window fits", () => {
    const { state, attached } = make(["a"]);
    state.attach();
    expect(attached).toEqual([["a"]]);
  });

  it("shows the readout for a hovered segment, and the overflow warning when over and not hovering", () => {
    const { state } = make(["a", "b"], {}, { limit: 400 });
    expect(state.readoutSegment).toBeNull();
    state.hoverId = "a";
    expect(state.readoutSegment?.id).toBe("a");
  });

  it("filters by search text and type", () => {
    const { state } = make();
    state.query = "beta";
    expect(state.visible.map((i) => i.id)).toEqual(["b"]);
    state.query = "";
    state.filter = "file";
    expect(state.visible.map((i) => i.id)).toEqual(["a"]);
  });
});

describe("ContextBlock components", () => {
  let target: HTMLElement | undefined;
  let instance: ReturnType<typeof mount> | undefined;

  const render = (props: Record<string, unknown> = {}): HTMLElement => {
    target = document.createElement("div");
    document.body.appendChild(target);
    instance = mount(Picker, { target, props: props as never });
    flushSync();
    return target;
  };

  const rows = (root: HTMLElement) => Array.from(root.querySelectorAll("[data-slot='context-block-row']")) as HTMLElement[];
  const footerText = (root: HTMLElement) => root.querySelector("[data-slot='context-block-footer']")?.textContent ?? "";
  const attachButton = (root: HTMLElement) =>
    Array.from(root.querySelectorAll("button")).find((b) => b.textContent?.includes("Attach")) as HTMLButtonElement;

  afterEach(() => {
    if (instance) unmount(instance);
    instance = undefined;
    target?.remove();
    target = undefined;
  });

  it("renders the header, readout, meter, status, toolbar, list and footer", () => {
    const root = render();
    for (const slot of ["context-block-header", "context-block-readout", "context-block-status", "context-block-toolbar", "context-block-list", "context-block-footer"]) {
      expect(root.querySelector(`[data-slot='${slot}']`)).not.toBeNull();
    }
    expect(root.querySelector("[role='meter']")).not.toBeNull();
  });

  it("shows the model tag and the source count in the header", () => {
    const root = render();
    expect(root.textContent).toContain("GPT-5");
    expect(root.textContent).toContain("8 sources");
  });

  it("lists every source with its cost in full mode", () => {
    const root = render();
    expect(rows(root)).toHaveLength(8);
    expect(root.textContent).toContain("18.4k");
    expect(root.textContent).toContain("96.8k");
  });

  it("ticks a row to select it, updating the footer count and the bound selection", () => {
    const root = render();
    const row = rows(root)[1];
    (row.querySelector("input[type='checkbox']") as HTMLInputElement).click();
    flushSync();
    expect(root.querySelector("[data-testid='selected']")?.textContent).toBe("policy");
    expect(footerText(root)).toContain("1 selected");
    expect(footerText(root)).toContain("18.4k tokens");
  });

  it("switches an item with excerpts to its excerpt cost and shows the mode toggle once selected", () => {
    const root = render({ selected: ["policy"] });
    expect(root.querySelector("[aria-label='How to include Chargeback policy v3']")).not.toBeNull();
    const excerpts = Array.from(root.querySelectorAll("[aria-label='How to include Chargeback policy v3'] button")).find((b) => b.textContent === "Excerpts") as HTMLButtonElement;
    excerpts.click();
    flushSync();
    expect(root.querySelector("[data-testid='modes']")?.textContent).toBe('{"policy":"excerpts"}');
    expect(footerText(root)).toContain("3.2k tokens");
  });

  it("hides the mode toggle for sources without excerpts", () => {
    const root = render({ selected: ["export"] });
    expect(root.querySelector("[aria-label^='How to include disputes_oct']")).toBeNull();
  });

  it("filters the list by search text", () => {
    const root = render();
    const search = root.querySelector("input[type='search']") as HTMLInputElement;
    search.value = "webhooks";
    search.dispatchEvent(new Event("input", { bubbles: true }));
    flushSync();
    expect(rows(root)).toHaveLength(1);
    expect(rows(root)[0].textContent).toContain("Processor webhooks reference");
  });

  it("shows an empty message when nothing matches", () => {
    const root = render();
    const search = root.querySelector("input[type='search']") as HTMLInputElement;
    search.value = "zzz";
    search.dispatchEvent(new Event("input", { bubbles: true }));
    flushSync();
    expect(rows(root)).toHaveLength(0);
    expect(root.textContent).toContain("Nothing matches your search");
  });

  it("offers only the source types present, and filters by them", () => {
    const root = render();
    const filter = root.querySelector("[aria-label='Source type']") as HTMLElement;
    expect(filter).not.toBeNull();
    const chats = Array.from(filter.querySelectorAll("button")).find((b) => b.textContent === "Chats") as HTMLButtonElement;
    chats.click();
    flushSync();
    expect(rows(root)).toHaveLength(2);
  });

  it("disables Attach until something is picked, and disables Clear with nothing picked", () => {
    const root = render();
    expect(attachButton(root).disabled).toBe(true);
    const clear = Array.from(root.querySelectorAll("button")).find((b) => b.textContent === "Clear") as HTMLButtonElement;
    expect(clear.disabled).toBe(true);
  });

  it("clears the selection", () => {
    const root = render({ selected: ["policy", "rules"] });
    const clear = Array.from(root.querySelectorAll("button")).find((b) => b.textContent === "Clear") as HTMLButtonElement;
    clear.click();
    flushSync();
    expect(root.querySelector("[data-testid='selected']")?.textContent).toBe("");
  });

  it("shows the overflow warning and blocks Attach when the picks exceed the window", () => {
    const root = render({ selected: ["export", "policy"], limit: 50000, reserved: { label: "System", tokens: 0 } });
    expect(root.textContent).toContain("Over the window by");
    expect(attachButton(root).disabled).toBe(true);
  });
});
