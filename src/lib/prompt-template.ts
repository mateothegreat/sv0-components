const PLACEHOLDER_RE = /\{\{\s*([a-zA-Z0-9_.-]+)\s*\}\}/g;

function formatTemplateValue(value: unknown): string {
  if (value === null || value === undefined) {
    return "";
  }
  if (typeof value === "string") {
    return value;
  }
  if (typeof value === "number" || typeof value === "boolean") {
    return String(value);
  }
  if (Array.isArray(value)) {
    return value
      .map((item) => formatTemplateValue(item).trim())
      .filter((item) => item.length > 0)
      .join(", ");
  }
  return "";
}

function resolvePath(scope: Record<string, unknown>, path: string): { found: boolean; value: unknown } {
  const segments = path.split(".").filter(Boolean);
  if (segments.length === 0) {
    return { found: false, value: undefined };
  }

  const root = segments[0];
  if (!Object.hasOwn(scope, root)) {
    return { found: false, value: undefined };
  }

  let current: unknown = scope[root];
  for (let i = 1; i < segments.length; i++) {
    if (current === null || current === undefined || typeof current !== "object") {
      return { found: true, value: undefined };
    }
    const key = segments[i];
    if (!Object.hasOwn(current, key)) {
      return { found: true, value: undefined };
    }
    current = (current as Record<string, unknown>)[key];
  }

  return { found: true, value: current };
}

/** Returns true when `template` contains a `{{name}}` placeholder (ignoring surrounding whitespace). */
export function hasTemplateVariable(template: string, name: string): boolean {
  const escaped = name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return new RegExp(`\\{\\{\\s*${escaped}\\s*\\}\\}`).test(template);
}

/**
 * Substitutes `{{path.to.value}}` placeholders against `variables`.
 *
 * - Dotted paths resolve nested object properties (e.g. `{{post.title}}`).
 * - Arrays format as comma-delimited strings (e.g. `{{post.tags}}` -> `"a, b, c"`).
 * - Missing nested properties on known roots resolve to `""`.
 * - Unknown root keys stay intact unless `clearUnknown` is `true`.
 */
export function renderPromptTemplate(
  template: string,
  variables?: Record<string, unknown>,
  options: { clearUnknown?: boolean } = {}
): string {
  if (!template) {
    return template;
  }
  const scope = variables ?? {};
  const clearUnknown = options.clearUnknown ?? false;

  return template.replace(PLACEHOLDER_RE, (fullMatch, path: string) => {
    const { found, value } = resolvePath(scope, path);
    if (!found) {
      return clearUnknown ? "" : fullMatch;
    }
    return formatTemplateValue(value);
  });
}
