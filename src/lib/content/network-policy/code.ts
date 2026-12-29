import type { NetworkPolicyCodeLine } from "./types";

/**
 * Joins highlighted code lines back into plain source text for the copy button.
 *
 * @param lines - Tokenised code lines.
 * @returns The source text with `\n` between lines.
 */
export function linesToText(lines: NetworkPolicyCodeLine[]): string {
  return lines.map((line) => line.map((token) => token.text).join("")).join("\n");
}

/**
 * Maps a token kind to its Tailwind colour classes.
 *
 * @param kind - Token kind, defaults to plain.
 * @returns Tailwind class string for the token.
 */
export function tokenClass(kind: string = "plain"): string {
  switch (kind) {
    case "keyword":
      return "text-purple-600 dark:text-purple-400";
    case "method":
    case "string":
      return "text-green-700 dark:text-green-500";
    case "comment":
      return "text-muted-foreground";
    default:
      return "text-foreground";
  }
}
