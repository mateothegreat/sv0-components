import * as matchers from "@testing-library/jest-dom/matchers";
import { cleanup } from "@testing-library/svelte";
import { afterEach, expect } from "vitest";

expect.extend(matchers);

// Vitest globals are off, so Testing Library cannot register this itself.
afterEach(() => cleanup());
