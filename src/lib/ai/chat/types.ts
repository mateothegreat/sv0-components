/** Kind of template variable. Each kind draws its own chip. */
export type AIVariableType = "text" | "file" | "select" | "number";

/** One choice for a `select` variable. */
export type AIVariableOption = { value: string; label?: string };

/** Declares one variable used in the template. */
export type AIVariableSpec = {
  /** Name used in the template as `{{name}}`. */
  name: string;
  /** Chip kind. @default "text" */
  type?: AIVariableType;
  /** Choices for a `select` variable. */
  options?: AIVariableOption[];
  /** Files offered by a `file` variable. */
  files?: string[];
  /** Lowest allowed value for a `number` variable. */
  min?: number;
  /** Highest allowed value for a `number` variable. */
  max?: number;
  /** Step used by the number stepper. @default 1 */
  step?: number;
  /** Starting value for a `number` variable. Defaults to `min`. */
  defaultNumber?: number;
};

/** Current value per variable name. */
export type AIValues = Record<string, string | number>;

/** One piece of a parsed template: literal text, or a `{{name}}` placeholder. */
export type AITemplateSegment = { type: "text"; text: string } | { type: "variable"; name: string };
