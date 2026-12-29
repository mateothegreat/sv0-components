import adapter from "@sveltejs/adapter-node";
import { sveltekit } from "@sveltejs/kit/vite";
import tailwindcss from "@tailwindcss/vite";
import { statSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { join } from "node:path";
import Icons from "unplugin-icons/vite";
import { defineConfig, type Plugin } from "vite";

const distSrc = fileURLToPath(new URL("../dist/src", import.meta.url));

const isFile = (p: string) => {
  try {
    return statSync(p).isFile();
  } catch {
    return false;
  }
};

/**
 * `@sv0/components` exports `./*` -> `dist/src/*` without extension probing,
 * so `@sv0/components/utils/text` (dist/src/utils/text.js) and
 * `@sv0/components/content/blog/features` (dist/src/.../index.js) don't resolve.
 * Resolve them here instead of changing dist (dist is built/deployed separately).
 */
function sv0ExtensionlessSubpaths(): Plugin {
  return {
    name: "sv0-extensionless-subpaths",
    enforce: "pre",
    resolveId(id) {
      const match = id.match(/^@sv0\/components\/(.+)$/);
      if (!match) return null;
      const base = join(distSrc, match[1]);
      for (const candidate of [base, `${base}.js`, join(base, "index.js")]) {
        if (isFile(candidate)) return candidate;
      }
      return null;
    }
  };
}

export default defineConfig({
  resolve: {
    alias: {
      $components: fileURLToPath(new URL("./src/components", import.meta.url))
    }
  },
  plugins: [
    sv0ExtensionlessSubpaths(),
    Icons({ compiler: "svelte" }),
    tailwindcss(),
    await sveltekit({
      adapter: adapter(),
      prerender: { handleHttpError: "warn" }
    })
  ]
});
