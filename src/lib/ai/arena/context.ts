import { getContext, setContext } from "svelte";
import type { ArenaManager } from "./manager.svelte";

const ARENA_KEY = Symbol("arena");

/** Provides the manager to the arena's parts. Called by `Arena.Root`. */
export const setArena = (manager: ArenaManager): ArenaManager => setContext(ARENA_KEY, manager);

/** Reads the manager inside `Arena.Root`. Throws outside a root. */
export const useArena = (): ArenaManager => {
  const manager = getContext<ArenaManager | undefined>(ARENA_KEY);
  if (!manager) throw new Error("Arena parts must be used inside <Arena.Root>.");
  return manager;
};
