import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { UseClipboard } from "./use-clipboard.svelte";

describe("UseClipboard", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("starts with no status", () => {
    const clipboard = new UseClipboard();
    expect(clipboard.status).toBeUndefined();
    expect(clipboard.copied).toBe(false);
  });

  it("reports failure when the Clipboard API is unavailable, and resets after the delay", async () => {
    const clipboard = new UseClipboard({ delay: 100 });
    const result = await clipboard.copy("hello");
    expect(result).toBe("failure");
    expect(clipboard.status).toBe("failure");
    expect(clipboard.copied).toBe(false);
    vi.advanceTimersByTime(100);
    expect(clipboard.status).toBeUndefined();
  });

  it("restarts the reset timer when copy is called again before it fires", async () => {
    const clipboard = new UseClipboard({ delay: 100 });
    await clipboard.copy("first");
    vi.advanceTimersByTime(60);
    await clipboard.copy("second");
    vi.advanceTimersByTime(60);
    expect(clipboard.status).toBe("failure");
    vi.advanceTimersByTime(40);
    expect(clipboard.status).toBeUndefined();
  });
});
