import type { CodeLang } from "../../display/code/highlight";

/** Fence names that map to a language the highlighter knows. Anything else is plain text. */
const LANGUAGES = new Map<string, CodeLang>([
  ["bash", "bash"],
  ["sh", "bash"],
  ["shell", "bash"],
  ["html", "html"],
  ["javascript", "javascript"],
  ["js", "javascript"],
  ["json", "json"],
  ["powershell", "powershell"],
  ["ps1", "powershell"],
  ["python", "python"],
  ["py", "python"],
  ["svelte", "svelte"],
  ["typescript", "typescript"],
  ["ts", "typescript"]
]);

/**
 * Maps a fence name, such as `ts` or `svelte`, to a language the highlighter supports. Unknown
 * names return `text`, so an unusual fence never breaks highlighting.
 */
export const toCodeLang = (name: string | undefined): CodeLang =>
  (name !== undefined && LANGUAGES.get(name)) || "text";

/**
 * Reads the fence name from a `language-*` class. Markdown fences put it on the `code` element.
 * Returns `undefined` when there is no such class.
 */
export const languageOf = (className: unknown): string | undefined => {
  const names = Array.isArray(className)
    ? className.filter((c): c is string => typeof c === "string")
    : typeof className === "string"
      ? className.split(" ")
      : [];
  const found = names.find((name) => name.startsWith("language-"));
  return found?.slice("language-".length);
};
