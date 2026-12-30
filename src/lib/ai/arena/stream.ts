/**
 * A runner streams a model's answer as text chunks. It must stop when `signal` aborts.
 * Replace `simulatedRunner` with a real provider (for example OpenRouter streaming) by passing
 * your own `ArenaRunner` to each `ArenaHandler`.
 */
export type ArenaRunner = (prompt: string, signal: AbortSignal) => AsyncIterable<string>;

/** Resolves after `ms`, or early when `signal` aborts. */
const pause = (ms: number, signal: AbortSignal): Promise<void> =>
  new Promise((resolve) => {
    const timer = setTimeout(resolve, ms);
    signal.addEventListener("abort", () => {
      clearTimeout(timer);
      resolve();
    }, { once: true });
  });

/**
 * Simulated streamer. Emits `text` a few words at a time with a delay between chunks.
 * Only for development and demos.
 */
export const simulatedRunner = (
  text: string,
  options: { wordsPerChunk?: number; delayMs?: number; failAfterChunks?: number } = {}
): ArenaRunner => {
  const size = options.wordsPerChunk ?? 3;
  const delay = options.delayMs ?? 30;
  return async function* (_prompt, signal) {
    const words = text.split(" ");
    let chunks = 0;
    for (let i = 0; i < words.length; i += size) {
      if (signal.aborted) return;
      if (options.failAfterChunks !== undefined && chunks >= options.failAfterChunks) {
        throw new Error("Simulated stream interrupted.");
      }
      await pause(delay, signal);
      if (signal.aborted) return;
      yield words.slice(i, i + size).join(" ") + " ";
      chunks += 1;
    }
  };
};
