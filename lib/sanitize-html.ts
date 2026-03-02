/**
 * Server-safe sanitizer for rendered post HTML.
 * This avoids heavy DOM dependencies during Next.js build while removing
 * common executable vectors before dangerouslySetInnerHTML.
 */
export function sanitizeForRender(html: string): string {
  if (!html) return "";

  return (
    html
      // Remove risky container tags entirely.
      .replace(/<\s*(script|style|iframe|object|embed|meta|base|form)\b[^>]*>[\s\S]*?<\s*\/\s*\1\s*>/gi, "")
      .replace(/<\s*(script|style|iframe|object|embed|meta|base|form)\b[^>]*\/?>/gi, "")
      // Remove inline event handlers (onload=, onclick=, etc).
      .replace(/\s+on[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, "")
      // Remove srcdoc payloads.
      .replace(/\s+srcdoc\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, "")
      // Remove javascript: and data:text/html urls (quoted and unquoted).
      .replace(/\s+(href|src)\s*=\s*(?:"\s*(?:javascript:|data:\s*text\/html)[^"]*"|'\s*(?:javascript:|data:\s*text\/html)[^']*'|\s*(?:javascript:|data:\s*text\/html)[^\s>]+)/gi, "")
  );
}
