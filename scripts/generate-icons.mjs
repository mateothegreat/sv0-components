// Replaces `~icons/lucide/<name>` imports with generated static Svelte icon
// components so the published package needs no Vite icon plugin.
//
// Usage: node scripts/generate-icons.mjs
//
// 1. Scans src/lib for `~icons/lucide/<name>` imports.
// 2. Writes src/lib/icons/lucide/<name>.svelte from @iconify-json/lucide.
// 3. Rewrites each import to a relative path to the generated component.
// 4. Removes src/lib/icons.d.ts (only needed for the virtual module).

import { createRequire } from "node:module";
import { existsSync, readFileSync, readdirSync, rmSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, join, relative, sep } from "node:path";
import { fileURLToPath } from "node:url";

const require = createRequire(import.meta.url);
const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const srcLib = join(root, "src", "lib");
const iconsDir = join(srcLib, "icons", "lucide");
const prefix = "~icons/lucide/";

// Import names that differ from lucide's canonical icon id.
const renamed = {
  calendar1: "calendar-1",
  share2: "share-2"
};

const lucide = require("@iconify-json/lucide/icons.json");

/** @returns {string[]} all files under dir with the given extensions */
function walk(dir, exts, out = []) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) walk(full, exts, out);
    else if (exts.some((e) => entry.name.endsWith(e))) out.push(full);
  }
  return out;
}

/** Extract the icon name following `prefix` up to the closing quote. */
function namesIn(text) {
  const names = [];
  let at = text.indexOf(prefix);
  while (at !== -1) {
    const start = at + prefix.length;
    const end = text.indexOf('"', start);
    names.push(text.slice(start, end));
    at = text.indexOf(prefix, end);
  }
  return names;
}

/** Resolve an import name to its lucide icon body/size. */
function resolveIcon(name) {
  const id = renamed[name] ?? name;
  if (lucide.icons[id]) return { body: lucide.icons[id].body, width: lucide.icons[id].width ?? lucide.width, height: lucide.icons[id].height ?? lucide.height };
  const alias = lucide.aliases?.[id];
  if (alias && lucide.icons[alias.parent]) {
    const parent = lucide.icons[alias.parent];
    if (alias.hFlip || alias.vFlip || alias.rotate) {
      throw new Error(`alias "${name}" uses a transform; handle explicitly`);
    }
    return { body: parent.body, width: parent.width ?? lucide.width, height: parent.height ?? lucide.height };
  }
  throw new Error(`lucide icon not found for "${name}"`);
}

function componentSource({ body, width, height }) {
  return `<script lang="ts">
  import type { SVGAttributes } from "svelte/elements";

  let { ...rest }: SVGAttributes<SVGSVGElement> = $props();
</script>

<svg xmlns="http://www.w3.org/2000/svg" width="1em" height="1em" viewBox="0 0 ${width} ${height}" {...rest}>${body}</svg>
`;
}

const files = walk(srcLib, [".svelte", ".ts"]);
const names = new Set();
for (const file of files) {
  for (const name of namesIn(readFileSync(file, "utf8"))) names.add(name);
}

mkdirSync(iconsDir, { recursive: true });
for (const name of names) {
  writeFileSync(join(iconsDir, `${name}.svelte`), componentSource(resolveIcon(name)));
}

for (const file of files) {
  const text = readFileSync(file, "utf8");
  if (!text.includes(prefix)) continue;
  let next = text;
  for (const name of namesIn(text)) {
    let rel = relative(dirname(file), join(iconsDir, `${name}.svelte`)).split(sep).join("/");
    if (!rel.startsWith(".")) rel = `./${rel}`;
    next = next.replaceAll(`"${prefix}${name}"`, `"${rel}"`);
  }
  writeFileSync(file, next);
}

const virtualTypes = join(srcLib, "icons.d.ts");
if (existsSync(virtualTypes)) rmSync(virtualTypes);

console.log(`generated ${names.size} icon components in ${relative(root, iconsDir)}`);
