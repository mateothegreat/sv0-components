import { svelte } from "@sveltejs/vite-plugin-svelte";
import { playwright } from "@vitest/browser-playwright";
import Icons from "unplugin-icons/vite";
import { defineConfig } from "vitest/config";

export default defineConfig({
  plugins: [svelte(), Icons({ compiler: "svelte" })],
  test: {
    projects: [
      {
        root: __dirname,
        test: {
          name: "ts",
          environment: "node",
          include: ["src/**/*.types.test.ts"],
          typecheck: {
            enabled: true,
            include: ["src/**/*.types.test.ts"],
            tsconfig: "tsconfig.test.json"
          }
        }
      },
      {
        // Mount with the client build of Svelte, and load one copy of the library.
        resolve: {
          conditions: ["browser"],
          alias: { "@sv0/components": __dirname + "/src/lib" }
        },
        root: __dirname,
        test: {
          name: "unit",
          setupFiles: [__dirname + "/vitest.setup.ts"],
          environment: "jsdom",
          include: ["src/**/*.test.ts"],
          exclude: ["src/**/*.types.test.ts", "src/**/*.svelte.test.ts"]
        }
      },
      {
        // Load one copy of the library: its self-references would otherwise use dist/.
        resolve: { alias: { "@sv0/components": __dirname + "/src/lib" } },
        test: {
          root: __dirname,
          name: "browser",
          include: ["src/**/*.svelte.test.ts"],
          browser: {
            enabled: true,
            headless: true,
            provider: playwright(),
            instances: [{ browser: "chromium" }]
          }
        }
      }
    ]
  }
});
