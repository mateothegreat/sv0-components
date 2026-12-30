import type { ModelOption } from "./types";

/**
 * Models whose name, provider, or description contains the query, ignoring case. An empty query
 * returns every model. Uses plain string matching, no regex.
 */
export const filterModels = (models: ModelOption[], query: string): ModelOption[] => {
  const q = query.trim().toLowerCase();
  if (q.length === 0) return models;
  return models.filter((model) =>
    [model.name, model.provider ?? "", model.description ?? ""].some((field) =>
      field.toLowerCase().includes(q)
    )
  );
};

/**
 * Moves the active index by `step`, wrapping at both ends. Returns 0 for an empty list.
 */
export const nextIndex = (current: number, length: number, step: 1 | -1): number => {
  if (length === 0) return 0;
  return (current + step + length) % length;
};
