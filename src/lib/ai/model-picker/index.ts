import Root from "./root.svelte";

export { filterModels, nextIndex } from "./filter";
export type { ModelOption } from "./types";

/** Model name that opens a searchable model list in a popover. */
export const ModelPicker = Root;
export default Root;
