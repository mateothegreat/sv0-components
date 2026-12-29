import { existsSync, readFileSync, readdirSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { describe, expect, it } from "vitest";

const srcLib = resolve(process.cwd(), "src/lib");

function walk(dir: string, out: string[] = []): string[] {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) walk(full, out);
    else if (entry.name.endsWith(".svelte") || entry.name.endsWith(".ts")) out.push(full);
  }
  return out;
}

describe("generated lucide icons", () => {
  const files = walk(srcLib).filter((f) => !f.endsWith("icons.test.ts"));

  it("leaves no virtual ~icons imports behind", () => {
    const offenders = files.filter((f) => readFileSync(f, "utf8").includes("~icons/"));
    expect(offenders).toEqual([]);
  });

  it("resolves every relative icon import to a generated component", () => {
    const missing: string[] = [];
    for (const file of files) {
      const text = readFileSync(file, "utf8");
      const marker = "icons/lucide/";
      let at = text.indexOf(marker);
      while (at !== -1) {
        const start = text.lastIndexOf('"', at) + 1;
        const end = text.indexOf('"', at);
        const target = join(dirname(file), text.slice(start, end));
        if (!existsSync(target)) missing.push(`${file} -> ${target}`);
        at = text.indexOf(marker, end);
      }
    }
    expect(missing).toEqual([]);
  });
});
