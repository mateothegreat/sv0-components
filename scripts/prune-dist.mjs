// Removes test-only files that svelte-package copies into dist: *.test.* files, fixtures folders,
// and the *-harness.svelte / test-helper / test-wrapper components the tests mount.
import { readdirSync, rmSync, statSync } from "node:fs";
import { join } from "node:path";

const root = new URL("../dist", import.meta.url).pathname;

const isTestOnly = (name) =>
  name.includes(".test.") ||
  name === "fixtures" ||
  name.endsWith("-harness.svelte") ||
  name.startsWith("test-helper") ||
  name.startsWith("test-wrapper");

let removed = 0;
const walk = (dir) => {
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    if (isTestOnly(name)) {
      rmSync(path, { recursive: true, force: true });
      removed += 1;
      continue;
    }
    if (statSync(path).isDirectory()) walk(path);
  }
};

walk(root);
console.log(`prune-dist: removed ${removed} test-only entries`);
