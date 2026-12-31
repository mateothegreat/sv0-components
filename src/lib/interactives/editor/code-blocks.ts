import type { MappedComponent } from "@cartamd/plugin-component";
import type { Component } from "svelte";
import { languageOf, toCodeLang } from "./code-language";
import MarkdownCodeBlock from "./markdown-code-block.svelte";

/** Node types as Carta's component plugin sees them. Derived, so no extra type package is needed. */
type HastElement = Parameters<MappedComponent<unknown>["match"]>[0];
type HastChild = HastElement["children"][number];

/** Text of a node and everything under it. */
export const textOf = (node: HastChild): string => {
  if (node.type === "text") return node.value;
  if (node.type === "element") return node.children.map(textOf).join("");
  return "";
};

const isCodeElement = (node: HastChild): node is HastElement =>
  node.type === "element" && node.tagName === "code";

/**
 * Maps a fenced code block (`<pre><code>`) to the styled `CodeBlock`. The placeholder carries the
 * code text and the language as attributes, which the mounted component receives as props.
 * During server rendering the block stays as plain markup, since there is no DOM to mount into.
 */
export const codeBlockComponent: MappedComponent<Component<{ dataCode?: string; dataLang?: string }>> = {
  id: "code-block",
  match: (node) => node.tagName === "pre" && node.children.some(isCodeElement),
  render: (node) => {
    if (typeof document === "undefined") return [node];
    const code = node.children.find(isCodeElement);
    if (!code) return [node];
    const name = languageOf(code.properties?.className);
    return [
      {
        type: "element",
        tagName: "span",
        properties: {
          "data-component": "code-block",
          "data-code": textOf(code),
          "data-lang": toCodeLang(name)
        },
        children: []
      }
    ];
  },
  component: MarkdownCodeBlock
};
