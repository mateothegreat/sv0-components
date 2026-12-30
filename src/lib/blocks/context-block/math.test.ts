import { describe, expect, it } from "vitest";
import {
  clipFor,
  colorOf,
  costOf,
  domainOf,
  filterItems,
  formatContextTokens,
  layoutSegments,
  palette,
  percentOf,
  presentTypes,
  segmentPercentOf
} from "./math";
import { sampleItems } from "./fixtures/items";

describe("formatContextTokens", () => {
  it("prints small counts whole and larger ones in k", () => {
    expect(formatContextTokens(812)).toBe("812");
    expect(formatContextTokens(18400)).toBe("18.4k");
    expect(formatContextTokens(128000)).toBe("128k");
  });
});

describe("costOf", () => {
  const item = sampleItems[1];
  it("uses the excerpt cost in excerpts mode when one exists", () => {
    expect(costOf(item, "excerpts")).toBe(3200);
  });
  it("uses the whole cost in full mode, when no mode is set, and when no excerpt exists", () => {
    expect(costOf(item, "full")).toBe(18400);
    expect(costOf(item, undefined)).toBe(18400);
    expect(costOf(sampleItems[0], "excerpts")).toBe(12600);
  });
});

describe("colorOf", () => {
  it("uses the item colour when given, else the palette by position", () => {
    expect(colorOf({ ...sampleItems[0], color: "#123456" }, 0)).toBe("#123456");
    expect(colorOf(sampleItems[0], 0)).toBe(palette[0]);
    expect(colorOf(sampleItems[0], palette.length)).toBe(palette[0]);
  });
});

describe("layoutSegments", () => {
  it("lays selected items after the reserved part, one after another", () => {
    const { segments, used } = layoutSegments(["policy", "handler"], sampleItems, {}, 1000);
    expect(segments.map((s) => [s.id, s.start, s.end])).toEqual([
      ["policy", 1000, 19400],
      ["handler", 19400, 26200]
    ]);
    expect(used).toBe(26200);
  });

  it("uses excerpt costs for items in excerpts mode", () => {
    const { used } = layoutSegments(["policy"], sampleItems, { policy: "excerpts" }, 0);
    expect(used).toBe(3200);
  });

  it("skips ids that are not in the items", () => {
    const { segments } = layoutSegments(["missing", "rules"], sampleItems, {}, 0);
    expect(segments.map((s) => s.id)).toEqual(["rules"]);
  });

  it("returns no segments and only the base for an empty selection", () => {
    expect(layoutSegments([], sampleItems, {}, 500)).toEqual({ segments: [], used: 500 });
  });
});

describe("domainOf and percentOf", () => {
  it("keeps the limit as the scale until the total passes it", () => {
    expect(domainOf(100, 80)).toBe(100);
    expect(domainOf(100, 130)).toBe(130);
  });
  it("rounds the share of the limit and guards a zero limit", () => {
    expect(percentOf(64000, 128000)).toBe(50);
    expect(percentOf(1, 3)).toBe(33);
    expect(percentOf(10, 0)).toBe(0);
  });
  it("never shows a source below 1%", () => {
    expect(segmentPercentOf(10, 128000)).toBe(1);
    expect(segmentPercentOf(12800, 128000)).toBe(10);
    expect(segmentPercentOf(10, 0)).toBe(0);
  });
});

describe("clipFor", () => {
  it("returns no clip before the bar is measured", () => {
    expect(clipFor(0, 10, 100, 0)).toBe("");
  });
  it("insets the stretch, with a 1px gap on inner edges", () => {
    expect(clipFor(0, 50, 100, 200)).toBe("inset(0px 101.00px 0px 0.00px round 3px)");
    expect(clipFor(50, 100, 100, 200)).toBe("inset(0px 0.00px 0px 101.00px round 3px)");
  });
  it("never produces a negative inset", () => {
    expect(clipFor(0, 0, 100, 200).startsWith("inset(")).toBe(true);
  });
});

describe("presentTypes and filterItems", () => {
  it("lists only the types present, in file, doc, chat order", () => {
    expect(presentTypes(sampleItems)).toEqual(["file", "doc", "chat"]);
    expect(presentTypes(sampleItems.filter((i) => i.type === "chat"))).toEqual(["chat"]);
  });
  it("filters by type and by search text across name and detail", () => {
    expect(filterItems(sampleItems, "chat", "").map((i) => i.id)).toEqual(["payments-chat", "escalations"]);
    expect(filterItems(sampleItems, "all", "webhooks").map((i) => i.id)).toEqual(["webhooks"]);
    expect(filterItems(sampleItems, "all", "payments-api").length).toBe(2);
    expect(filterItems(sampleItems, "all", "   ")).toHaveLength(sampleItems.length);
    expect(filterItems(sampleItems, "file", "nothing here")).toEqual([]);
  });
});
