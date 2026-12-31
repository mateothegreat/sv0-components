import { describe, expect, it } from "vitest";
import { languageOf, toCodeLang } from "./code-language";

describe("toCodeLang", () => {
  it("maps short fence names to the highlighter's language", () => {
    expect(toCodeLang("ts")).toBe("typescript");
    expect(toCodeLang("js")).toBe("javascript");
    expect(toCodeLang("sh")).toBe("bash");
    expect(toCodeLang("py")).toBe("python");
    expect(toCodeLang("ps1")).toBe("powershell");
    expect(toCodeLang("svelte")).toBe("svelte");
  });

  it("falls back to text for unknown or missing names", () => {
    expect(toCodeLang("cobol")).toBe("text");
    expect(toCodeLang(undefined)).toBe("text");
    expect(toCodeLang("")).toBe("text");
  });

  it("does not resolve object prototype keys", () => {
    expect(toCodeLang("constructor")).toBe("text");
    expect(toCodeLang("toString")).toBe("text");
  });
});

describe("languageOf", () => {
  it("reads the fence name from a language class array", () => {
    expect(languageOf(["language-ts", "extra"])).toBe("ts");
  });

  it("reads the fence name from a class string", () => {
    expect(languageOf("hljs language-svelte")).toBe("svelte");
  });

  it("returns undefined when there is no language class", () => {
    expect(languageOf(["plain"])).toBeUndefined();
    expect(languageOf(undefined)).toBeUndefined();
    expect(languageOf(42)).toBeUndefined();
  });
});
