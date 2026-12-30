// Only `import type` from `@chefanna-co/types`: it ships `.ts` sources, which `node --test` cannot load from node_modules.
/** Tag lifecycle status. Mirrors `TagStatus` in @chefanna-co/types. */
export type TagStatus = "imported" | "published" | "hidden";

/** Shared label for posts, recipes, pantry ingredients and assets. Mirrors `Tag` in @chefanna-co/types. */
export interface Tag {
  id: string;
  name: string;
  slug: string;
  status: TagStatus;
  created: string;
  updated: string;
}

export const normalizeTagList = (values: readonly string[]): string[] => {
  const seen: Record<string, true> = {};
  const out: string[] = [];
  for (const raw of values) {
    const cleaned = raw.trim().replace(/\s+/g, " ");
    if (!cleaned) continue;
    const key = cleaned.toLowerCase();
    if (seen[key]) continue;
    seen[key] = true;
    out.push(cleaned);
  }
  return out;
};

export const parseTagsSearchParams = (searchParams: URLSearchParams): string[] => {
  const rawValues = [...searchParams.getAll("tags"), ...searchParams.getAll("tag")];
  const parts = rawValues.flatMap((value) => value.split(","));
  return normalizeTagList(parts);
};

export const buildRecipeTagsHref = (tags: readonly string[]): string => {
  const cleaned = normalizeTagList(tags);
  if (cleaned.length === 0) return "/recipes/tags";
  return `/recipes/tags?tags=${cleaned.map((t) => encodeURIComponent(t)).join(",")}`;
};

export const slugifyTagName = (raw: string): string =>
  raw
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

const stripCodeFence = (raw: string): string =>
  raw
    .trim()
    .replace(/^```(?:json)?\s*\r?\n?/i, "")
    .replace(/\r?\n?\s*```\s*$/i, "")
    .trim();

/** Normalizes and deduplicates generated tag values, dropping anything that is not a string. */
const toGeneratedTagList = (values: readonly unknown[]): string[] =>
  normalizeTagList(
    values.flatMap((value) => (typeof value === "string" ? [value.replace(/^[\s\-*•"']+|[\s"']+$/g, "")] : []))
  ).map((tag) => tag.toLowerCase());

const parseGeneratedTagJson = (candidate: string): string[] | null => {
  try {
    const parsed: unknown = JSON.parse(candidate);
    if (Array.isArray(parsed)) return toGeneratedTagList(parsed);
    if (parsed && typeof parsed === "object" && Array.isArray((parsed as { tags?: unknown }).tags)) {
      return toGeneratedTagList((parsed as { tags: unknown[] }).tags);
    }
  } catch {
    // Not JSON; the caller tries the other supported shapes.
  }
  return null;
};

/** Reads the finished string values of a JSON array body that may still be arriving. */
const readJsonStrings = (body: string): string[] => Array.from(body.matchAll(/"((?:[^"\\]|\\.)*)"/g), (match) => match[1].replace(/\\(.)/g, "$1"));

/**
 * Reads tags out of JSON that is still streaming or malformed. Returns null when the text is not
 * shaped like JSON so plain-text parsing can take over.
 */
const scanUnfinishedTagJson = (text: string): string[] | null => {
  const arrayBody = /"tags"\s*:\s*\[([^\]]*)/.exec(text)?.[1] ?? /^\s*\[([^\]]*)/.exec(text)?.[1];
  if (arrayBody !== undefined) return readJsonStrings(arrayBody);
  // An object that has not reached its `tags` key yet has nothing to show.
  return /^\s*\{/.test(text) ? [] : null;
};

/**
 * Extracts tag names from AI-generated output: a JSON object with a `tags` array, a JSON array, or
 * comma/newline separated plain text, optionally wrapped in code fences or short prose.
 *
 * Pass `incomplete = true` while the response is still streaming so a half-received tag is withheld.
 */
export const parseGeneratedTags = (raw: string, incomplete = false): string[] => {
  const stripped = stripCodeFence(raw);
  if (!stripped) return [];

  const parsed = parseGeneratedTagJson(stripped);
  if (parsed !== null) return parsed;

  const embedded = stripped.match(/\{[\s\S]*\}|\[[\s\S]*\]/);
  const embeddedTags = embedded ? parseGeneratedTagJson(embedded[0]) : null;
  if (embeddedTags !== null) return embeddedTags;

  const unfinished = scanUnfinishedTagJson(stripped);
  if (unfinished !== null) return unfinished;

  const parts = stripped.split(/[,\n]+/);
  return toGeneratedTagList(incomplete ? parts.slice(0, -1) : parts);
};

export type TagUsageFilterType = "all" | "recipes" | "ingredients" | "posts" | "assets" | "unused";
export type TagUsageSort = "usage" | "name" | "recipes" | "ingredients" | "posts" | "assets";

export interface AdminTagUsageRow extends Pick<Tag, "id" | "name" | "slug"> {
  status?: Tag["status"];
  created?: string;
  updated?: string;
  recipes_count?: number;
  ingredients_count?: number;
  posts_count?: number;
  assets_count?: number;
  total_count?: number;
  hidden_count?: number;
}

export interface AdminTagUsage extends Pick<Tag, "id" | "name" | "slug" | "created" | "updated"> {
  status?: Tag["status"];
  recipesCount: number;
  ingredientsCount: number;
  postsCount: number;
  assetsCount: number;
  totalCount: number;
  hiddenCount: number;
}

export interface AdminTagRecipeItem {
  id: string;
  title: string;
  slug: string;
  category: string;
  status: string;
}

export interface AdminTagIngredientItem {
  id: string;
  name: string;
  category: string;
}

export interface AdminTagPostItem {
  id: string;
  title: string;
  slug: string;
  category: string;
  status: string;
}

export interface AdminTagAssetItem {
  id: string;
  title: string;
  type: string;
  folder: string;
  url: string;
}

export interface AdminTagContentRow {
  tag: AdminTagUsageRow;
  recipes?: AdminTagRecipeItem[];
  ingredients?: AdminTagIngredientItem[];
  posts?: AdminTagPostItem[];
  assets?: AdminTagAssetItem[];
}

export interface AdminTagContent {
  tag: AdminTagUsage;
  recipes: AdminTagRecipeItem[];
  ingredients: AdminTagIngredientItem[];
  posts: AdminTagPostItem[];
  assets: AdminTagAssetItem[];
}

export const normalizeTagUsage = (raw: AdminTagUsageRow): AdminTagUsage => {
  const recipesCount = Number(raw.recipes_count) || 0;
  const ingredientsCount = Number(raw.ingredients_count) || 0;
  const postsCount = Number(raw.posts_count) || 0;
  const assetsCount = Number(raw.assets_count) || 0;
  const totalCount = typeof raw.total_count === "number" ? raw.total_count : recipesCount + ingredientsCount + postsCount + assetsCount;
  const hiddenCount = Number(raw.hidden_count) || 0;
  return {
    id: raw.id,
    name: raw.name,
    slug: raw.slug,
    status: raw.status,
    created: raw.created ?? "",
    updated: raw.updated ?? "",
    recipesCount,
    ingredientsCount,
    postsCount,
    assetsCount,
    totalCount,
    hiddenCount
  };
};

export const normalizeTagContent = (raw: AdminTagContentRow): AdminTagContent => ({
  tag: normalizeTagUsage(raw.tag),
  recipes: Array.isArray(raw.recipes) ? raw.recipes : [],
  ingredients: Array.isArray(raw.ingredients) ? raw.ingredients : [],
  posts: Array.isArray(raw.posts) ? raw.posts : [],
  assets: Array.isArray(raw.assets) ? raw.assets : []
});
