import { getContext, setContext } from "svelte";
import type { ContextBlockState } from "./state.svelte";

const CONTEXT_BLOCK_KEY = Symbol("context-block");

/** Provide the shared state to the block's parts. Called by `ContextBlock.Root`. */
export const setContextBlock = (state: ContextBlockState): ContextBlockState =>
  setContext(CONTEXT_BLOCK_KEY, state);

/** Read the shared state inside `ContextBlock.Root`. Throws outside a root. */
export const useContextBlock = (): ContextBlockState => {
  const state = getContext<ContextBlockState | undefined>(CONTEXT_BLOCK_KEY);
  if (!state) throw new Error("ContextBlock parts must be used inside <ContextBlock.Root>.");
  return state;
};
