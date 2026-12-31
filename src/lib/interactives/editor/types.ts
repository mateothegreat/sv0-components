/** Write and Preview tabs, or the two panes side by side. */
export type EditorMode = "tabs" | "split";

/** Plugins that can be switched on or off. */
export type EditorPlugin = "emojis" | "codeHighlighting" | "slashCommands" | "anchors" | "upload";

/** Settings a playground or form can hold for the editor. */
export type EditorSettings = {
  mode: EditorMode;
  toolbar: boolean;
  placeholder: string;
  plugins: Record<EditorPlugin, boolean>;
};
