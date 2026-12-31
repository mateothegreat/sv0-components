import Root from "./root.svelte";

export { clampNumber, parseTemplate, renderTemplate, stepNumber, valueOf, variableNames } from "./template";
export { countGptTokens } from "./tokens";
export type { AITemplateSegment, AIValues, AIVariableOption, AIVariableSpec, AIVariableType } from "./types";

/** Saved prompt with template variables drawn as badges, plus Save as new template and Send. */
export const AIChatInput = Root;
export default Root;
