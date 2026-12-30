import { afterEach, describe, expect, it } from "vitest";
import { flushSync, mount, unmount } from "svelte";
import { DocumentBlock } from "./index";
import Doc from "./fixtures/document.svelte";

describe("DocumentBlock", () => {
  let target: HTMLElement | undefined;
  let instance: ReturnType<typeof mount> | undefined;

  const render = (): HTMLElement => {
    target = document.createElement("div");
    document.body.appendChild(target);
    instance = mount(Doc, { target });
    flushSync();
    return target;
  };

  afterEach(() => {
    if (instance) unmount(instance);
    instance = undefined;
    target?.remove();
    target = undefined;
  });

  it("renders the card with the breadcrumb, title and status", () => {
    const root = render();
    expect(root.querySelector("[data-slot='document-block']")).not.toBeNull();
    expect(root.querySelector("[data-slot='document-header']")?.textContent).toContain("Atlas workspace › Launch");
    expect(root.querySelector("h1")?.textContent).toBe("Atlas 2.0 launch brief");
    const pill = root.querySelector("[data-slot='document-header'] [data-slot='document-pill']") as HTMLElement;
    expect(pill.dataset.tone).toBe("info");
    expect(pill.textContent).toContain("In review");
  });

  it("numbers sections and shows their heading", () => {
    const root = render();
    const section = root.querySelector("[data-slot='document-section']") as HTMLElement;
    expect(section.querySelector("span")?.textContent).toBe("01");
    expect(section.querySelector("h2")?.textContent?.replace("01", "").trim()).toBe("Overview");
  });

  it("renders the callout with its tone and due tag", () => {
    const root = render();
    const callout = root.querySelector("[data-slot='document-callout']") as HTMLElement;
    expect(callout.dataset.tone).toBe("warning");
    expect(callout.textContent).toContain("Decision needed");
    expect(callout.textContent).toContain("Due Fri");
    expect(callout.className).toContain("border-amber-500/30");
  });

  it("shows metrics with a delta badge in the default success tone", () => {
    const root = render();
    const stat = root.querySelector("[data-slot='document-stats']") as HTMLElement;
    expect(stat.textContent).toContain("68%");
    const delta = stat.querySelector("[data-slot='document-pill']") as HTMLElement;
    expect(delta.dataset.tone).toBe("success");
    expect(delta.textContent).toContain("+14 pts");
  });

  it("reports the done count and the progress bar width in the checklist", () => {
    const root = render();
    const list = root.querySelector("[data-slot='document-checklist']") as HTMLElement;
    expect(list.textContent).toContain("1/2 complete");
    const bar = list.querySelector("[role='progressbar']") as HTMLElement;
    expect(bar.getAttribute("aria-valuenow")).toBe("1");
    expect((bar.firstElementChild as HTMLElement).style.width).toBe("50%");
  });

  it("strikes through done items and shows owners", () => {
    const root = render();
    const items = root.querySelectorAll("[data-slot='document-checklist'] li");
    expect(items[0].querySelector("span.line-through")).not.toBeNull();
    expect(items[1].querySelector("span.line-through")).toBeNull();
    expect(items[1].textContent).toContain("EM");
  });

  it("renders table rows with their status tone", () => {
    const root = render();
    const row = root.querySelector("[data-slot='document-table'] tbody tr") as HTMLElement;
    expect(row.textContent).toContain("Feature freeze");
    const pill = row.querySelector("[data-slot='document-pill']") as HTMLElement;
    expect(pill.dataset.tone).toBe("success");
  });

  it("renders the quote with its attribution", () => {
    const root = render();
    const quote = root.querySelector("[data-slot='document-quote']") as HTMLElement;
    expect(quote.textContent).toContain("we will move");
    expect(quote.textContent).toContain("Nadia Okafor, GM at Meridian");
  });

  it("renders the footer text on both sides", () => {
    const root = render();
    const footer = root.querySelector("[data-slot='document-footer']") as HTMLElement;
    expect(footer.textContent).toContain("3 open threads");
    expect(footer.textContent).toContain("Last edit by Maya Okafor");
  });

  it("exports every part under DocumentBlock", () => {
    for (const part of [
      DocumentBlock.Root, DocumentBlock.Header, DocumentBlock.Section, DocumentBlock.Paragraph,
      DocumentBlock.Callout, DocumentBlock.Stats, DocumentBlock.Checklist, DocumentBlock.Table,
      DocumentBlock.Quote, DocumentBlock.Footer, DocumentBlock.Pill
    ]) {
      expect(part).toBeTypeOf("function");
    }
  });
});
