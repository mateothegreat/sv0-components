// Adds explicit `exports` entries to package.json for every module in src/lib,
// so `@sv0/components/<path>` resolves to the emitted dist file for both
// `<path>.js` modules and `<path>/index.js` folders. The existing wildcard
// `./*` only maps to the bare path, which does not probe extensions or index.
//
// Usage: pnpm run build && node scripts/generate-exports.mjs
// Existing exports are preserved; only missing keys are added.

import { existsSync, readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { dirname, join, relative, sep } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const srcLib = join(root, "src", "lib");
const pkgPath = join(root, "package.json");

function walk(dir, out = []) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) walk(full, out);
    else out.push(full);
  }
  return out;
}

const isPublishable = (file) =>
  file.endsWith(".ts") &&
  !file.endsWith(".d.ts") &&
  !file.endsWith(".test.ts") &&
  !file.endsWith(".spec.ts");

const pkg = JSON.parse(readFileSync(pkgPath, "utf8"));
const exportsMap = pkg.exports ?? {};
const added = [];
const missingDist = [];

for (const file of walk(srcLib).filter(isPublishable)) {
  const rel = relative(srcLib, file).split(sep).join("/");
  // "x/index.ts" -> key "./x", target "x/index.js"; "x.ts" -> "./x", "x.js"; "x.svelte.ts" -> "./x.svelte", "x.svelte.js"
  let keyPath;
  let distRel;
  if (rel.endsWith("/index.ts")) {
    keyPath = rel.slice(0, -"/index.ts".length);
    distRel = `${keyPath}/index.js`;
  } else if (rel.endsWith(".svelte.ts")) {
    keyPath = rel.slice(0, -".ts".length);
    distRel = `${keyPath}.js`;
  } else if (rel.endsWith(".ts")) {
    keyPath = rel.slice(0, -".ts".length);
    distRel = `${keyPath}.js`;
  } else {
    continue;
  }
  if (keyPath === "index") continue; // root entry is "."
  const key = `./${keyPath}`;
  if (exportsMap[key]) continue;

  const distFile = join(root, "dist", "src", distRel);
  if (!existsSync(distFile)) {
    missingDist.push(distRel);
    continue;
  }
  const typesRel = `${distRel.slice(0, -".js".length)}.d.ts`;
  exportsMap[key] = {
    types: `./dist/types/${typesRel}`,
    svelte: `./dist/src/${distRel}`,
    import: `./dist/src/${distRel}`,
    default: `./dist/src/${distRel}`
  };
  added.push(key);
}

if (missingDist.length > 0) {
  throw new Error(`dist missing for ${missingDist.length} modules, run "pnpm run build" first:\n${missingDist.slice(0, 10).join("\n")}`);
}

pkg.exports = Object.fromEntries(
  Object.keys(exportsMap)
    .sort()
    .map((k) => [k, exportsMap[k]])
);
writeFileSync(pkgPath, `${JSON.stringify(pkg, null, 2)}\n`);
console.log(`added ${added.length} exports entries`);
