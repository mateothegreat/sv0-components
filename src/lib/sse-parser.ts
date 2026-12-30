export interface SSEEvent {
  event: string;
  data: string;
  id: string;
}

export interface SSEFinishResult {
  hasIncompleteEvent: boolean;
}

/**
 * Incremental WHATWG-compliant SSE parser over raw Uint8Array chunks. Handles arbitrary chunk
 * boundaries, multi-byte UTF-8 sequences split across chunks, CRLF/LF/CR line endings (including
 * CR/LF split across chunks), multiline data fields, comment lines, multiple events per chunk,
 * leading BOM, and incomplete final events.
 */
export class SSEParser {
  private readonly decoder = new TextDecoder("utf-8");
  private buffer = "";
  private firstChunk = true;
  private pendingCR = false;
  private eventType = "";
  private eventId = "";
  private dataLines: string[] = [];

  feed(chunk: Uint8Array): SSEEvent[] {
    let text = this.decoder.decode(chunk, { stream: true });
    if (text.length === 0) {
      return [];
    }

    if (this.firstChunk) {
      this.firstChunk = false;
      if (text.startsWith("\uFEFF")) {
        text = text.slice(1);
      }
    }

    if (this.pendingCR) {
      this.pendingCR = false;
      if (text.startsWith("\n")) {
        text = text.slice(1);
      }
    }

    this.buffer += text;
    return this.drainLines();
  }

  /**
   * Flushes any trailing decoder bytes at EOF without dispatching an unterminated final event (per
   * the WHATWG SSE specification).
   */
  finish(): SSEFinishResult {
    const tail = this.decoder.decode();
    if (tail.length > 0) {
      this.buffer += tail;
    }
    const hasIncompleteEvent = this.buffer.length > 0 || this.dataLines.length > 0 || this.eventType.length > 0;
    return { hasIncompleteEvent };
  }

  private drainLines(): SSEEvent[] {
    const events: SSEEvent[] = [];
    let start = 0;

    for (let i = 0; i < this.buffer.length; i++) {
      const ch = this.buffer.charCodeAt(i);
      if (ch !== 10 && ch !== 13) {
        continue;
      }

      const line = this.buffer.slice(start, i);
      if (ch === 13) {
        if (i + 1 < this.buffer.length && this.buffer.charCodeAt(i + 1) === 10) {
          i += 1;
        } else if (i + 1 === this.buffer.length) {
          this.pendingCR = true;
        }
      }

      start = i + 1;
      const dispatched = this.processLine(line);
      if (dispatched) {
        events.push(dispatched);
      }
    }

    this.buffer = this.buffer.slice(start);
    return events;
  }

  private processLine(line: string): SSEEvent | null {
    if (line === "") {
      if (this.dataLines.length === 0) {
        this.eventType = "";
        return null;
      }
      const event: SSEEvent = {
        event: this.eventType || "message",
        data: this.dataLines.join("\n"),
        id: this.eventId
      };
      this.eventType = "";
      this.dataLines = [];
      return event;
    }

    if (line.startsWith(":")) {
      return null;
    }

    const colonIndex = line.indexOf(":");
    let field: string;
    let value: string;
    if (colonIndex === -1) {
      field = line;
      value = "";
    } else {
      field = line.slice(0, colonIndex);
      value = line.slice(colonIndex + 1);
      if (value.startsWith(" ")) {
        value = value.slice(1);
      }
    }

    switch (field) {
      case "event":
        this.eventType = value;
        break;
      case "data":
        this.dataLines.push(value);
        break;
      case "id":
        if (!value.includes("\0")) {
          this.eventId = value;
        }
        break;
      case "retry":
        break;
    }

    return null;
  }
}
