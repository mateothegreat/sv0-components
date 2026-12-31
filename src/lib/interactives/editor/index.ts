import Root from "./root.svelte";

export { createEditorCarta, editorPlugins, type EditorPluginOptions } from "./carta";
export type { EditorMode, EditorPlugin, EditorSettings } from "./types";

/** Markdown editor with a live preview, built on Carta. */
export { Root as Editor };
export default Root;
