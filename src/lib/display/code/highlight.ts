import { createHighlighterCoreSync, type HighlighterCore } from "shiki/core";
import { createJavaScriptRegexEngine } from "shiki/engine/javascript";
import bash from "shiki/langs/bash.mjs";
import javascript from "shiki/langs/javascript.mjs";
import json from "shiki/langs/json.mjs";
import powershell from "shiki/langs/powershell.mjs";
import python from "shiki/langs/python.mjs";
import typescript from "shiki/langs/typescript.mjs";
import githubDark from "shiki/themes/github-dark.mjs";

// Sync highlighter (JS regex engine, no WASM) so highlighting also works during SSR/prerender.
const THEME = "github-dark";
const LANGS = [
  "bash",
  "powershell",
  "python",
  "javascript",
  "typescript",
  "json"
] as const;
export type CodeLang = (typeof LANGS)[number] | "text";

let highlighter: HighlighterCore | undefined;

function getHighlighter(): HighlighterCore {
  highlighter ??= createHighlighterCoreSync({
    themes: [githubDark],
    langs: [bash, powershell, python, javascript, typescript, json],
    engine: createJavaScriptRegexEngine()
  });
  return highlighter;
}

/**
 * Returns highlighted `<pre><code>` HTML. Output is escaped by Shiki.
 * Lines listed in `marked` (1-based) get a `highlighted` class on their `.line` element.
 */
export function highlight(code: string, lang: CodeLang = "text", marked: number[] = []): string {
  const marks = new Set(marked);
  return getHighlighter().codeToHtml(code, {
    lang,
    theme: THEME,
    transformers: [
      {
        pre(node: any) {
          delete node.properties.style; // let the surrounding container set the background
        },
        line(node: any, line: number) {
          if (marks.has(line)) this.addClassToHast(node, "highlighted");
        }
      }
    ]
  });
}
