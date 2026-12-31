import { flushSync, mount, unmount } from "svelte";
import { afterEach, describe, expect, it } from "vitest";
import PropsTableHarness from "./props-table-harness.svelte";
import type { PropRow } from "./index";

describe("PropsTable", () => {
  let component: ReturnType<typeof mount> | undefined;

  const rows: PropRow[] = [
    { name: "mode", type: '"tabs" | "split" | "auto"', default: '"auto"', description: "Layout." },
    { name: "value", type: "string", description: "Markdown text.", required: true }
  ];

  const render = (props: { rows?: PropRow[] } = {}) => {
    component = mount(PropsTableHarness, { target: document.body, props });
    flushSync();
    return document.body.querySelector<HTMLElement>("[data-slot='props-table']");
  };

  afterEach(async () => {
    if (component) await unmount(component);
    component = undefined;
    document.body.innerHTML = "";
  });

  it("renders a header row and one body row per prop", () => {
    const table = render({ rows });
    expect(table?.querySelectorAll("thead th")).toHaveLength(4);
    expect(table?.querySelectorAll("[data-slot='props-table-row']")).toHaveLength(2);
  });

  it("shows the name, type, default and description of each prop", () => {
    const table = render({ rows });
    const first = table?.querySelector("[data-slot='props-table-row']");
    expect(first?.querySelector("td")?.textContent).toContain("mode");
    expect(first?.querySelector("code")?.textContent).toBe('"tabs" | "split" | "auto"');
    expect(first?.textContent).toContain('"auto"');
    expect(first?.textContent).toContain("Layout.");
  });

  it("shows a dash when a prop has no default", () => {
    const table = render({ rows });
    const second = table?.querySelectorAll("[data-slot='props-table-row']")[1];
    expect(second?.querySelectorAll("td")[2]?.textContent?.trim()).toBe("—");
  });

  it("marks required props with an asterisk", () => {
    const table = render({ rows });
    const second = table?.querySelectorAll("[data-slot='props-table-row']")[1];
    expect(second?.querySelector("[aria-label='required']")?.textContent).toBe("*");
    const first = table?.querySelector("[data-slot='props-table-row']");
    expect(first?.querySelector("[aria-label='required']")).toBeNull();
  });

  it("renders an empty body when there are no rows", () => {
    const table = render();
    expect(table?.querySelectorAll("tbody tr")).toHaveLength(0);
  });
});
