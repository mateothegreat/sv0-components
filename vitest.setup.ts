import * as matchers from "@testing-library/jest-dom/matchers";
import { cleanup } from "@testing-library/svelte";
import { afterEach, expect } from "vitest";

expect.extend(matchers);

// Vitest globals are off, so Testing Library cannot register this itself.
afterEach(() => cleanup());

// jsdom does not implement DragEvent. This subclass gives tests real events that carry the pointer
// coordinates the drag-drop attachments read, so drag and drop runs for real in unit tests.
if (typeof DragEvent === "undefined") {
  globalThis.DragEvent = class DragEvent extends MouseEvent {
    dataTransfer: DataTransfer | null = null;
    constructor(type: string, init: MouseEventInit = {}) {
      super(type, init);
    }
  } as unknown as typeof globalThis.DragEvent;
}
