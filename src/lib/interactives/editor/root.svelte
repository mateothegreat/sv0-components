<script lang="ts">
  import { MarkdownEditor } from "carta-md";
  import "carta-md/default.css";
  // Plugin stylesheets. Without these, the slash menu and emoji picker render unstyled.
  import "@cartamd/plugin-slash/default.css";
  import "@cartamd/plugin-emoji/default.css";
  import "@cartamd/plugin-anchor/default.css";
  import { onDestroy } from "svelte";
  import { cn } from "#lib/utils/index.js";
  import type { WithOptionalClass } from "@sv0/components/utils/props";
  import { createEditorCarta, type EditorPluginOptions } from "./carta";

  /**
   * Markdown editor with a live preview. Built on Carta, with emoji, code highlighting, slash
   * commands, heading anchors, attachments and components as plugins.
   */
  type EditorProps = EditorPluginOptions & {
    /** Markdown text (bindable). */
    value?: string;
    /** Placeholder shown when empty. */
    placeholder?: string;
    /**
     * Write and preview in tabs (the Write and Preview switcher stays visible at every width), or
     * side by side. `auto` is the same as `tabs`.
     * @default "tabs"
     */
    mode?: "tabs" | "split" | "auto";
    /** Hide the formatting toolbar. @default false */
    disableToolbar?: boolean;
  } & WithOptionalClass;

  let {
    value = $bindable(""),
    placeholder,
    mode = "tabs",
    disableToolbar = false,
    upload,
    components,
    anchors,
    emojis,
    codeHighlighting,
    slashCommands,
    class: className
  }: EditorProps = $props();

  // Plugins are set once per mount. Changing them later needs a remount (e.g. a `{#key}` block).
  // svelte-ignore state_referenced_locally
  const carta = createEditorCarta({ upload, components, anchors, emojis, codeHighlighting, slashCommands });

  /** Tab indents by two spaces in the write pane. Shift+Tab keeps its normal focus behaviour. */
  const TAB_WIDTH = "  ";
  const indentWithSpaces = (event: KeyboardEvent): void => {
    if (event.key !== "Tab" || event.shiftKey || event.defaultPrevented) return;
    const field = event.target;
    if (!(field instanceof HTMLTextAreaElement)) return;
    // Stop here so Carta's own Tab handling on the textarea does not also insert a tab character.
    event.preventDefault();
    event.stopPropagation();
    const { selectionStart, selectionEnd } = field;
    field.setRangeText(TAB_WIDTH, selectionStart, selectionEnd, "end");
    // Carta listens for input events, so this keeps the markdown value and undo history in sync.
    field.dispatchEvent(new Event("input", { bubbles: true }));
  };

  // Carta renders the preview in a debounced promise and then writes into the preview element. If the
  // editor unmounts while a render is pending, that write hits a null element and throws. Once the
  // editor is destroyed, the pending render never settles, so the stale write never runs.
  let alive = true;
  const renderWhileAlive = carta.render.bind(carta);
  carta.render = (value: string) =>
    renderWhileAlive(value).then((html) => (alive ? html : new Promise<string>(() => {})));

  onDestroy(() => {
    alive = false;
  });
</script>

<div
  data-slot="editor"
  class={cn("editor-root h-full min-h-64 w-full", className)}
  onkeydowncapture={indentWithSpaces}>
  <MarkdownEditor {carta} bind:value {placeholder} mode={mode === "split" ? "split" : "tabs"} {disableToolbar} />
</div>

<style>
  /* Fill the parent instead of Carta's fixed height, so the editor never spills out of its card. */
  .editor-root,
  .editor-root :global(.carta-editor) {
    display: flex;
    flex-direction: column;
    height: 100%;
    max-height: 100%;
    min-height: 0;
  }

  /* Carta fixes its write and preview panes at 600px. Let them fill the editor and scroll inside it. */
  .editor-root :global(.carta-wrapper),
  .editor-root :global(.carta-container),
  .editor-root :global(.carta-input-wrapper),
  .editor-root :global(.carta-input),
  .editor-root :global(.carta-renderer) {
    flex: 1 1 auto;
    min-height: 0;
    height: 100%;
    max-height: 100%;
  }

  .editor-root :global(.carta-input),
  .editor-root :global(.carta-renderer) {
    overflow-y: auto;
  }

  /* Carta adds 1rem top and bottom margin to each pane. Inside a fixed-height pane that margin
     pushes the content past the box and creates a scrollbar. */
  .editor-root :global(.carta-container > *) {
    margin: 0;
  }

  /* The textarea is inline by default, which leaves a few pixels under it for the text baseline. */
  .editor-root :global(.carta-input textarea) {
    display: block;
  }

  /* One type scale for both panes: the write pane (monospace) and the preview share the same font
     size, line height and top padding, so lines and paragraphs line up across the split. */
  .editor-root {
    --editor-font-size: 0.875rem;
    --editor-line-height: 1.5rem;
    --editor-pad-top: 0.75rem;
  }

  /* Carta needs one monospace font on its input and highlight layers, or they drift apart. */
  .editor-root :global(.carta-font-code),
  .editor-root :global(.carta-input),
  .editor-root :global(.carta-input textarea),
  .editor-root :global(.carta-input pre) {
    font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
    font-size: var(--editor-font-size);
    line-height: var(--editor-line-height);
    letter-spacing: normal;
  }

  /* A tab character is two columns wide, matching what the Tab key inserts. The write pane and its
     highlight layer must agree, or the caret drifts past the text. */
  .editor-root :global(.carta-input textarea),
  .editor-root :global(.carta-input pre),
  .editor-root :global(.carta-renderer pre),
  .editor-root :global(.carta-renderer code) {
    tab-size: 2;
  }

  /* The top padding belongs to the textarea and the highlight layer, not their parent. Padding on
     the parent too pushes the highlight layer a line below the caret. */
  .editor-root :global(.carta-input textarea),
  .editor-root :global(.carta-input pre) {
    padding-top: var(--editor-pad-top);
  }
  .editor-root :global(.carta-input) {
    padding-top: 0;
  }

  .editor-root :global(.carta-renderer) {
    font-size: var(--editor-font-size);
    line-height: var(--editor-line-height);
    padding-top: var(--editor-pad-top);
  }

  /* Preview blocks use the same line height as the write pane. Headings keep their size but stay on the grid. */
  .editor-root :global(.carta-renderer p),
  .editor-root :global(.carta-renderer li),
  .editor-root :global(.carta-renderer blockquote),
  .editor-root :global(.carta-renderer pre),
  .editor-root :global(.carta-renderer code) {
    line-height: var(--editor-line-height);
  }

  /* Inline code becomes a badge. Padding and a border do not change the line box, and the font is
     smaller on the same fixed line height, so a line with a badge keeps the same spacing. Block code
     (inside pre) is left to the code block. */
  .editor-root :global(.carta-renderer :not(pre) > code) {
    display: inline;
    font-size: 0.85em;
    line-height: var(--editor-line-height);
    margin: 0 2px;
    padding: 0.05em 0.4em;
    border: 1px solid var(--border);
    border-radius: 0.375rem;
    background: var(--muted);
    color: var(--foreground);
  }

  .editor-root :global(.carta-renderer p),
  .editor-root :global(.carta-renderer ul),
  .editor-root :global(.carta-renderer ol),
  .editor-root :global(.carta-renderer blockquote),
  .editor-root :global(.carta-renderer pre) {
    margin: 0 0 var(--editor-line-height);
  }

  /* Tailwind's reset removes list markers. Put them back in the preview: dots for bullet lists and
     numbers for ordered lists, indented so the marker sits outside the text. */
  .editor-root :global(.carta-renderer ul) {
    list-style-type: disc;
    padding-left: 1.5rem;
  }
  .editor-root :global(.carta-renderer ol) {
    list-style-type: decimal;
    padding-left: 1.5rem;
  }
  .editor-root :global(.carta-renderer ul ul) {
    list-style-type: circle;
  }
  /* A list inside an item sits tight under its parent item. The paragraph margin would add a gap
     before the next item at the outer level. */
  .editor-root :global(.carta-renderer li > ul),
  .editor-root :global(.carta-renderer li > ol) {
    margin: 0;
  }
  .editor-root :global(.carta-renderer ol ol) {
    list-style-type: lower-alpha;
  }
  .editor-root :global(.carta-renderer li::marker) {
    color: var(--muted-foreground);
  }

  .editor-root :global(.carta-renderer h1),
  .editor-root :global(.carta-renderer h2),
  .editor-root :global(.carta-renderer h3) {
    margin: 0 0 0.5rem;
    line-height: 1.75rem;
  }

  /* Carta's default borders use a light grey that reads as white in dark mode. Use the theme token. */
  .editor-root :global(.carta-editor),
  .editor-root :global(.carta-editor *) {
    border-color: var(--border);
  }

  /* Dark mode, from the Carta docs (Editing Styles). The editor theme and the highlight theme
     both need overriding. Only the default Carta theme has these variables. */
  :global(html.dark) .editor-root :global(.carta-theme__default) {
    --border-color: var(--border-color-dark);
    --selection-color: var(--selection-color-dark);
    --focus-outline: var(--focus-outline-dark);
    --hover-color: var(--hover-color-dark);
    --caret-color: var(--caret-color-dark);
    --text-color: var(--text-color-dark);
  }

  /* Slash menu in dark mode. The plugin styles it through these variables. */
  :global(html.dark) .carta-slash {
    --background: #171717;
    --group-color: #a3a3a3;
    --title-color: #fafafa;
    --description-color: #a3a3a3;
    --hover-background: rgb(255 255 255 / 0.08);
    border: 1px solid rgb(255 255 255 / 0.1);
    box-shadow: 0 12px 32px rgb(0 0 0 / 0.45);
  }

  :global(html.dark) .editor-root :global(.shiki),
  :global(html.dark) .editor-root :global(.shiki span) {
    color: var(--shiki-dark) !important;
  }
</style>
