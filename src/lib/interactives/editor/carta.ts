import { Carta, type Plugin } from "carta-md";
import DOMPurify from "isomorphic-dompurify";
import { anchor } from "@cartamd/plugin-anchor";
import { attachment } from "@cartamd/plugin-attachment";
import { code } from "@cartamd/plugin-code";
import { component, type MappedComponent } from "@cartamd/plugin-component";
import { emoji } from "@cartamd/plugin-emoji";
import { slash } from "@cartamd/plugin-slash";
import { codeBlockComponent } from "./code-blocks";
import { mountComponents } from "./mount-components";

/** Options that select which Carta plugins are enabled and how they behave. */
export type EditorPluginOptions = {
  /** Uploads a dropped or pasted image and returns its URL. Enables the attachment plugin when given. */
  upload?: (file: File) => Promise<string | null>;
  /** Components that can be embedded in markdown. Enables the component plugin when given. */
  components?: MappedComponent<unknown>[];
  /** Heading anchor links. @default true */
  anchors?: boolean;
  /** Emoji shortcodes and the emoji picker. @default true */
  emojis?: boolean;
  /** Syntax highlighting in code blocks. @default true */
  codeHighlighting?: boolean;
  /** Slash commands menu. @default true */
  slashCommands?: boolean;
};

/**
 * Builds the plugin list from the options. Each plugin is only added when enabled.
 */
export const editorPlugins = (options: EditorPluginOptions = {}): Plugin[] => {
  const plugins: Plugin[] = [];
  if (options.codeHighlighting ?? true) plugins.push(code());
  if (options.emojis ?? true) plugins.push(emoji());
  if (options.slashCommands ?? true) plugins.push(slash());
  if (options.anchors ?? true) plugins.push(anchor());
  if (options.upload) plugins.push(attachment({ upload: options.upload }));
  // Code blocks in the preview use the styled CodeBlock when the Code plugin is on. The component
  // plugin mounts them after each render through `mountComponents`.
  const codeBlocks = (options.codeHighlighting ?? true) ? [codeBlockComponent] : [];
  plugins.push(component([...codeBlocks, ...(options.components ?? [])], mountComponents));
  return plugins;
};

/**
 * Sanitizes rendered HTML with DOMPurify. Works in the browser and during SSR.
 */
export const sanitizeHtml = (html: string): string => DOMPurify.sanitize(html);

/**
 * Creates a Carta instance with the plugins above. Rendered output is sanitized with DOMPurify,
 * because Carta does not sanitize by itself.
 */
export const createEditorCarta = (options: EditorPluginOptions = {}): Carta =>
  new Carta({
    sanitizer: sanitizeHtml,
    extensions: editorPlugins(options)
  });
