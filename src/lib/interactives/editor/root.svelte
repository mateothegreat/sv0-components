<script lang="ts">
  import { MarkdownEditor } from "carta-md";
  import "carta-md/default.css";
  // Plugin stylesheets. Without these, the slash menu and emoji picker render unstyled.
  import "@cartamd/plugin-slash/default.css";
  import "@cartamd/plugin-emoji/default.css";
  import "@cartamd/plugin-anchor/default.css";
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
    /** Write and preview in tabs, side by side, or chosen by window width. @default "auto" */
    mode?: "tabs" | "split" | "auto";
    /** Hide the formatting toolbar. @default false */
    disableToolbar?: boolean;
  } & WithOptionalClass;

  let {
    value = $bindable(""),
    placeholder,
    mode = "auto",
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
</script>

<div data-slot="editor" class={cn("editor-root h-full min-h-64 w-full", className)}>
  <MarkdownEditor {carta} bind:value {placeholder} {mode} {disableToolbar} />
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

  /* Carta needs one monospace font on its input and highlight layers, or they drift apart. */
  .editor-root :global(.carta-font-code) {
    font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
    font-size: 0.875rem;
    line-height: 1.5rem;
    letter-spacing: normal;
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
