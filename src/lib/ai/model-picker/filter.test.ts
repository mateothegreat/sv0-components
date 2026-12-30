import { describe, expect, it } from "vitest";
import { filterModels, nextIndex } from "./filter";
import type { ModelOption } from "./types";

const models: ModelOption[] = [
  { id: "a", name: "Claude Sonnet 5.5", provider: "Anthropic", description: "Balanced" },
  { id: "b", name: "GPT-6.1 Sol", provider: "OpenAI" },
  { id: "c", name: "Mistral Large 4" }
];

describe("filterModels", () => {
  it("returns every model for an empty or blank query", () => {
    expect(filterModels(models, "")).toHaveLength(3);
    expect(filterModels(models, "   ")).toHaveLength(3);
  });

  it("matches name, provider and description, ignoring case", () => {
    expect(filterModels(models, "sonnet").map((m) => m.id)).toEqual(["a"]);
    expect(filterModels(models, "OPENAI").map((m) => m.id)).toEqual(["b"]);
    expect(filterModels(models, "balanced").map((m) => m.id)).toEqual(["a"]);
  });

  it("returns an empty list when nothing matches", () => {
    expect(filterModels(models, "zzz")).toEqual([]);
  });
});

describe("nextIndex", () => {
  it("moves forward and backward and wraps at both ends", () => {
    expect(nextIndex(0, 3, 1)).toBe(1);
    expect(nextIndex(2, 3, 1)).toBe(0);
    expect(nextIndex(0, 3, -1)).toBe(2);
  });

  it("stays at zero for an empty list", () => {
    expect(nextIndex(0, 0, 1)).toBe(0);
  });
});
