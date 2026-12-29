import type { Snippet } from "svelte";

export interface BreadcrumbItem {
  label: string;
  href?: string;
}

export interface TagLineProps {
  date: Date | string;
  time: string | number;
  children?: Snippet;
  class?: string;
}

export interface ShareOptions {
  url: string;
  title: string;
  description?: string;
}
