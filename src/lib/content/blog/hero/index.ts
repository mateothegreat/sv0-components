import type { Component } from "svelte";
import Hero1 from "./hero-1.svelte";
import type { Hero1Props } from "./types";

export const Hero: {
  Hero1: Component<Hero1Props>;
} = {
  Hero1
};

export * from "./types.js";
