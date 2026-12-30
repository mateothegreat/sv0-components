import Author from "./author/author.svelte";
import { Post } from "./post";
import type * as Types from "./types";

export const Blog = {
  Author,
  Post
} as const;

export type { Types };
