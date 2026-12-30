// Helpers for detecting, normalizing, and sanitizing TipTap / Edra rich-text HTML.

const BLOCKED_CONTAINER_TAGS = /<(script|style|iframe|object|embed|form|textarea|noscript)\b[^>]*>[\s\S]*?<\/\1>/gi;
const BLOCKED_UNCLOSED_TAGS = /<(script|style|iframe|object|embed|form|textarea|noscript)\b[\s\S]*$/i;
const BLOCKED_SELF_CLOSING_TAGS = /<(script|style|iframe|object|embed|form|input|button|meta|link)\b[^>]*\/?>/gi;
const EVENT_HANDLER_ATTR = /\s+on[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi;
const UNSAFE_URL_ATTR = /\s+(href|src)\s*=\s*(?:"\s*(?:javascript|vbscript|data\s*:\s*text\/html)[^"]*"|'\s*(?:javascript|vbscript|data\s*:\s*text\/html)[^']*'|\s*(?:javascript|vbscript):[^\s>]+)/gi;

/** Returns true when rich-text HTML (or plain text) contains visible text or embedded media. */
export const hasRichTextContent = (value: string | undefined | null): boolean => {
  if (!value) return false;
  const trimmed = value.trim();
  if (!trimmed) return false;
  if (/<(img|video|audio)\b[^>]*src\s*=/i.test(trimmed)) return true;
  const text = trimmed
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;|&#160;/gi, " ")
    .replace(/\u200B/g, "")
    .trim();
  return text.length > 0;
};

/** Normalizes empty editor markup (such as `<p></p>`) to `""`, keeping non-empty content trimmed. */
export const normalizeRichText = (value: string | undefined | null): string => {
  if (!hasRichTextContent(value)) return "";
  return value!.trim();
};

/** Extracts readable plain text from rich-text HTML for single-line cards and previews. */
export const richTextToPlainText = (value: string | undefined | null): string => {
  if (!value) return "";
  return value
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;|&#160;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/\u200B/g, "")
    .replace(/\s+/g, " ")
    .trim();
};

const escapeHtml = (text: string): string => text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/** Sanitizes rich-text HTML for safe rendering; wraps plain text paragraphs when no HTML tags exist. */
export const sanitizeRichText = (value: string | undefined | null): string => {
  const normalized = normalizeRichText(value);
  if (!normalized) return "";
  if (!/<[a-z][\s\S]*>/i.test(normalized)) {
    return normalized
      .split(/\r?\n{2,}/)
      .map((para) => `<p>${escapeHtml(para.trim()).replace(/\r?\n/g, "<br>")}</p>`)
      .join("");
  }
  return normalized
    .replace(BLOCKED_CONTAINER_TAGS, "")
    .replace(BLOCKED_UNCLOSED_TAGS, "")
    .replace(BLOCKED_SELF_CLOSING_TAGS, "")
    .replace(EVENT_HANDLER_ATTR, "")
    .replace(UNSAFE_URL_ATTR, "");
};
