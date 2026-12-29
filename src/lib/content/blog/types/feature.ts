import type { Author, Image } from "@sv0/components/content/blog/types";
import type { Snippet } from "svelte";

export interface Feature {
  title: string | Snippet;
  description: string | Snippet;
  cover: Image;
  author?: Author;
}
