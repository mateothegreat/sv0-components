import { describe, expect, it } from "vitest";
import { Footer } from "./footer.svelte";
import { Row } from "./row.svelte";

describe("Footer", () => {
  it("constructs with empty rows and defaults", () => {
    const footer = new Footer({});
    expect(footer.sticky).toBe(false);
    expect(footer.rows).toEqual([]);
  });

  it("wraps provided rows in Row instances", () => {
    const footer = new Footer({ rows: [{ id: "r1" } as Partial<Row>] as never });
    expect(footer.rows).toHaveLength(1);
    expect(footer.rows?.[0]).toBeInstanceOf(Row);
  });
});
