import { flushSync, mount, unmount } from "svelte";
import { afterEach, describe, expect, it } from "vitest";
import CodeBlockHarness from "./code-block-harness.svelte";

describe("CodeBlock", () => {
  let component: ReturnType<typeof mount> | undefined;

  const render = (props: Record<string, unknown>) => {
    component = mount(CodeBlockHarness, { target: document.body, props });
    flushSync();
    return document.body.querySelector<HTMLElement>("[data-slot='code-block']");
  };

  afterEach(async () => {
    if (component) await unmount(component);
    component = undefined;
    document.body.innerHTML = "";
  });

  it("highlights the code with Shiki", () => {
    const block = render({ code: "const a = 1;", lang: "typescript" });
    expect(block?.querySelector("pre.shiki")).not.toBeNull();
    expect(block?.querySelectorAll("span").length).toBeGreaterThan(1);
    expect(block?.textContent).toContain("const a = 1;");
  });

  it("shows the language in a badge on the left of the header", () => {
    const block = render({ code: "x", lang: "svelte" });
    const header = block?.querySelector("[data-slot='code-block-header']");
    expect(
      header
        ?.querySelector("[data-slot='code-block-language']")
        ?.textContent?.trim()
    ).toBe("svelte");
    expect(
      header?.firstElementChild?.querySelector(
        "[data-slot='code-block-language']"
      )
    ).not.toBeNull();
  });

  it("shows the title next to the language badge", () => {
    const block = render({ code: "x", lang: "bash", title: "Install" });
    const titleEl = block?.querySelector(
      "[data-slot='code-block-header'] span:not([data-slot])"
    );
    expect(titleEl?.textContent).toBe("Install");
    expect(
      block
        ?.querySelector("[data-slot='code-block-language']")
        ?.textContent?.trim()
    ).toBe("bash");
  });

  it("omits the title when none is given", () => {
    const block = render({ code: "x", lang: "bash" });
    expect(
      block?.querySelector(
        "[data-slot='code-block-header'] span:not([data-slot])"
      )
    ).toBeNull();
  });

  it("renders plain text for an unknown language", () => {
    const block = render({ code: "hello", lang: "text" });
    expect(block?.textContent).toContain("hello");
  });

  it("shows the copy button by default and hides it with hideCopy", async () => {
    const shown = render({ code: "x" });
    expect(shown?.querySelector("button")?.getAttribute("aria-label")).toBe(
      "Copy code"
    );
    if (component) await unmount(component);
    document.body.innerHTML = "";
    component = undefined;

    const hidden = render({ code: "x", hideCopy: true });
    expect(hidden?.querySelector("button")).toBeNull();
  });

  it("escapes markup in the source", () => {
    const block = render({ code: "<script>alert(1)</script>", lang: "html" });
    expect(block?.querySelector("script")).toBeNull();
    expect(block?.textContent).toContain("<script>alert(1)</script>");
  });

  it("wraps long lines and hides horizontal overflow by default", () => {
    const body = render({ code: "x".repeat(200) })?.querySelector(
      "[data-slot='code-block-body']"
    ) as HTMLElement;
    expect(body.dataset.scrollable).toBe("false");
    expect(body.className).toContain("overflow-x-hidden");
    expect(body.className).not.toContain("overflow-x-auto");
  });

  it("scrolls horizontally when scrollable is set", () => {
    const body = render({
      code: "x".repeat(200),
      scrollable: true
    })?.querySelector("[data-slot='code-block-body']") as HTMLElement;
    expect(body.dataset.scrollable).toBe("true");
    expect(body.className).toContain("overflow-x-auto");
    expect(body.className).not.toContain("overflow-x-hidden");
  });
});
