import { SSEParser, type SSEEvent } from "./sse-parser";

export type InferenceStatus = "connecting" | "streaming" | "completed" | "failed" | "incomplete" | "cancelled";

export interface InferenceParams {
  text: string;
  instruction?: string;
  /** Optional background corpus/context sent alongside text and instruction. */
  corpus?: string;
  /** Output format requested from the inference service ("text" default or "html" for TipTap/Edra). */
  format?: "text" | "html";
  /** Hardcoded prompt template key on the REST API (e.g. "blogPost"). */
  template?: string;
  /** Optional user prompt concatenated with `template` on the REST API. */
  prompt?: string;
  /** Named template inputs sent to the inference service (`inputs` key-value pairs + placeholders). */
  inputs?: Record<string, unknown>;
  /** Defaults to same-origin SvelteKit streaming proxy "/admin/api/inference". */
  endpoint?: string;
  /** Optional fetch implementation override for unit tests. */
  fetchFn?: typeof fetch;
}

export interface InferenceState {
  readonly text: string;
  readonly status: InferenceStatus;
  readonly error: string | null;
  readonly cancel: () => void;
}

interface PreStreamErrorEnvelope {
  message?: string;
  error?: {
    code?: string;
    message?: string;
  };
}

interface DeltaPayload {
  text?: string;
}

interface StreamErrorPayload {
  code?: string;
  message?: string;
}

/**
 * Isolated per-call reactive state holder.
 *
 * Svelte 5 rune & module constraints:
 *
 * - Lives in `.svelte.ts` so the Svelte compiler transforms `$state` class fields into signals.
 * - Zero module-level mutable state: every `inference()` call creates an independent instance with its own reactive fields, AbortController, and reader, avoiding cross-request or SSR leaks.
 * - Callers must read properties directly (`session.text`, `session.status`) rather than destructuring the returned object, which would drop reactivity.
 * - `onDestroy()` cannot be called here because `inference()` is invoked from event handlers outside component initialization; calling components own `onDestroy(() => session?.cancel())`.
 */
class InferenceSession implements InferenceState {
  #text = $state("");
  #status = $state<InferenceStatus>("connecting");
  #error = $state<string | null>(null);

  #abortController = new AbortController();
  #reader: ReadableStreamDefaultReader<Uint8Array> | null = null;
  #cancelled = false;
  #settled = false;

  constructor(params: InferenceParams) {
    if (typeof window === "undefined" && !params.fetchFn) {
      this.#settled = true;
      this.#status = "failed";
      this.#error = "inference() can only be called in the browser.";
      return;
    }

    void this.#run(params);
  }

  get text(): string {
    return this.#text;
  }

  get status(): InferenceStatus {
    return this.#status;
  }

  get error(): string | null {
    return this.#error;
  }

  cancel = (): void => {
    if (this.#settled || this.#cancelled) {
      return;
    }
    this.#cancelled = true;
    this.#settled = true;
    this.#status = "cancelled";
    this.#error = null;

    const reader = this.#reader;
    this.#reader = null;
    if (reader) {
      void reader.cancel().catch(() => {
        // Ignore reader teardown errors during cancellation.
      });
    }
    this.#abortController.abort(new DOMException("Cancelled by user", "AbortError"));
  };

  async #run(params: InferenceParams): Promise<void> {
    console.log("inference #run() params", params);
    console.log(JSON.stringify(params, null, 2));

    const fetchImpl = params.fetchFn ?? fetch;
    const endpoint = params.endpoint ?? "/admin/api/inference";
    let streamStarted = false;

    try {
      const response = await fetchImpl(endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "text/event-stream"
        },
        body: JSON.stringify({
          text: params.text,
          ...(params.instruction ? { instruction: params.instruction } : {}),
          ...(params.corpus ? { corpus: params.corpus } : {}),
          ...(params.format ? { format: params.format } : {}),
          ...(params.template ? { template: params.template } : {}),
          ...(params.prompt ? { prompt: params.prompt } : {}),
          ...(params.inputs ? { inputs: params.inputs } : {})
        }),
        signal: this.#abortController.signal
      });

      console.log("inference #run() response", response);

      if (this.#cancelled) {
        return;
      }

      if (!response.ok) {
        const message = await extractPreStreamError(response);
        this.#fail(message);
        return;
      }

      const contentType = response.headers.get("content-type")?.toLowerCase() ?? "";
      if (!contentType.includes("text/event-stream") || !response.body) {
        this.#fail("Server returned an unexpected response instead of an event stream.");
        return;
      }

      streamStarted = true;
      const reader = response.body.getReader();
      this.#reader = reader;
      const parser = new SSEParser();

      while (true) {
        const { value, done } = await reader.read();

        if (this.#cancelled) {
          return;
        }

        if (done) {
          parser.finish();
          if (!this.#settled) {
            this.#markIncomplete("Connection lost before generation completed. Submit a new request to try again.");
          }
          return;
        }

        if (value && value.byteLength > 0) {
          const events = parser.feed(value);
          for (const ev of events) {
            if (this.#handleEvent(ev)) {
              return;
            }
          }
        }
      }
    } catch {
      if (this.#cancelled || this.#settled) {
        return;
      }
      if (streamStarted) {
        this.#markIncomplete("Connection was interrupted before generation completed. Submit a new request to try again.");
      } else {
        this.#fail("Network error while contacting the server. Check your connection and try again.");
      }
    } finally {
      const reader = this.#reader;
      this.#reader = null;
      if (reader) {
        try {
          await reader.cancel();
        } catch {
          // Ignore cancel errors on already-closed streams.
        }
        try {
          reader.releaseLock();
        } catch {
          // Ignore if lock was already released.
        }
      }
    }
  }

  #handleEvent(ev: SSEEvent): boolean {
    if (this.#settled || this.#cancelled) {
      return true;
    }

    switch (ev.event) {
      case "delta": {
        const payload = parseJSON<DeltaPayload>(ev.data);
        if (!payload || typeof payload.text !== "string") {
          this.#fail("Received malformed text chunk from server.");
          return true;
        }
        if (this.#status === "connecting") {
          this.#status = "streaming";
        }
        this.#text += payload.text;
        return false;
      }

      case "done": {
        this.#settled = true;
        this.#status = "completed";
        this.#error = null;
        return true;
      }

      case "error": {
        const payload = parseJSON<StreamErrorPayload>(ev.data);
        const message = payload?.message || "Generation did not complete.";
        if (payload?.code === "incomplete" || payload?.code === "unexpected_eof") {
          this.#markIncomplete(message);
        } else {
          this.#fail(message);
        }
        return true;
      }

      default:
        return false;
    }
  }

  #fail(message: string): void {
    if (this.#settled || this.#cancelled) {
      return;
    }
    this.#settled = true;
    this.#status = "failed";
    this.#error = message;
  }

  #markIncomplete(message: string): void {
    if (this.#settled || this.#cancelled) {
      return;
    }
    this.#settled = true;
    this.#status = "incomplete";
    this.#error = message;
  }
}

function parseJSON<T>(raw: string): T | null {
  try {
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

async function extractPreStreamError(response: Response): Promise<string> {
  try {
    const contentType = response.headers.get("content-type")?.toLowerCase() ?? "";
    if (contentType.includes("application/json")) {
      const body = (await response.json()) as PreStreamErrorEnvelope;
      const msg = body?.error?.message ?? body?.message;
      if (msg) {
        return msg;
      }
    }
  } catch {
    // Fall through to status message.
  }
  return `Request failed with status ${response.status}.`;
}

/**
 * Starts one streaming inference request and immediately returns a reactive $state object. Each call maintains independent state and cancellation controls.
 */
export function inference(params: InferenceParams): InferenceState {
  return new InferenceSession(params);
}
