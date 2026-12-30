import type { AITemplateSegment, AIValues, AIVariableSpec } from "./types";

const OPEN = "{{";
const CLOSE = "}}";

/**
 * Splits a template such as `Write to {{name}} about {{topic}}` into text and variable segments.
 * Uses plain string search, no regex. An unclosed or empty placeholder stays as text.
 */
export const parseTemplate = (template: string): AITemplateSegment[] => {
  const segments: AITemplateSegment[] = [];
  let cursor = 0;
  while (cursor < template.length) {
    const open = template.indexOf(OPEN, cursor);
    if (open === -1) break;
    const close = template.indexOf(CLOSE, open + OPEN.length);
    if (close === -1) break;
    if (open > cursor) segments.push({ type: "text", text: template.slice(cursor, open) });
    const name = template.slice(open + OPEN.length, close).trim();
    segments.push(name ? { type: "variable", name } : { type: "text", text: template.slice(open, close + CLOSE.length) });
    cursor = close + CLOSE.length;
  }
  if (cursor < template.length) segments.push({ type: "text", text: template.slice(cursor) });
  return segments;
};

/** Names of the variables in the template, in order of first appearance, without duplicates. */
export const variableNames = (template: string): string[] => {
  const names: string[] = [];
  for (const segment of parseTemplate(template)) {
    if (segment.type === "variable" && !names.includes(segment.name)) names.push(segment.name);
  }
  return names;
};

/** Keeps a number inside `min`..`max`. Missing bounds are ignored. */
export const clampNumber = (value: number, spec: AIVariableSpec): number => {
  let out = value;
  if (spec.min !== undefined && out < spec.min) out = spec.min;
  if (spec.max !== undefined && out > spec.max) out = spec.max;
  return out;
};

/** Value a variable has right now: the stored value, else its default. Numbers are always clamped. */
export const valueOf = (spec: AIVariableSpec, values: AIValues): string | number => {
  const stored = values[spec.name];
  if (spec.type === "number") {
    const base = typeof stored === "number" ? stored : (spec.defaultNumber ?? spec.min ?? 0);
    return clampNumber(base, spec);
  }
  if (stored !== undefined) return stored;
  return spec.type === "select" ? (spec.options?.[0]?.value ?? "") : (spec.files?.[0] ?? "");
};

/** Moves a number by one step up or down, staying inside its bounds. */
export const stepNumber = (spec: AIVariableSpec, current: number, direction: 1 | -1): number =>
  clampNumber(current + direction * (spec.step ?? 1), spec);

/** The prompt text as it will be sent: each placeholder replaced by its current value. */
export const renderTemplate = (template: string, specs: AIVariableSpec[], values: AIValues): string => {
  let out = "";
  for (const segment of parseTemplate(template)) {
    if (segment.type === "text") {
      out += segment.text;
      continue;
    }
    const spec = specs.find((s) => s.name === segment.name);
    out += spec ? String(valueOf(spec, values)) : `{{${segment.name}}}`;
  }
  return out;
};
