import { describe, expect, it } from "vitest";
import { createEditorCarta, editorPlugins, sanitizeHtml } from "./carta";

describe("editorPlugins", () => {
  it("enables the default plugins and no attachment or component plugin without options", () => {
    expect(editorPlugins()).toHaveLength(5);
  });

  it("adds the attachment plugin when an upload function is given", () => {
    expect(editorPlugins({ upload: async () => null })).toHaveLength(6);
  });

  it("drops a plugin when it is switched off", () => {
    expect(editorPlugins({ emojis: false, slashCommands: false })).toHaveLength(3);
    expect(editorPlugins({ anchors: false, codeHighlighting: false, emojis: false, slashCommands: false })).toHaveLength(1);
  });
});

describe("sanitizeHtml", () => {
  it("removes script tags and inline event handlers", () => {
    const clean = sanitizeHtml('<p onclick="x()">hi</p><script>alert(1)</script>');
    expect(clean).toContain("<p>hi</p>");
    expect(clean).not.toContain("script");
    expect(clean).not.toContain("onclick");
  });
});

describe("createEditorCarta", () => {
  it("renders markdown headings with anchor links", async () => {
    const carta = createEditorCarta();
    const html = await carta.render("# Hello");
    expect(html).toContain("<h1");
    expect(html).toContain("Hello");
    expect(html).toContain('href="#hello"');
  });

  it("sanitizes rendered output", async () => {
    const carta = createEditorCarta();
    const html = await carta.render('<img src=x onerror="alert(1)">');
    expect(html).not.toContain("onerror");
  });

  it("renders emoji shortcodes", async () => {
    const carta = createEditorCarta();
    const html = await carta.render("Ship it :rocket:");
    expect(html).toContain("🚀");
  });
});
