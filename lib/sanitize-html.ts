import DOMPurify from "isomorphic-dompurify";

/**
 * Sanitize rich HTML before rendering with dangerouslySetInnerHTML.
 * Keeps common formatting tags while removing executable payloads.
 */
export function sanitizeForRender(html: string): string {
  return DOMPurify.sanitize(html, {
    USE_PROFILES: { html: true },
    FORBID_TAGS: ["script", "style", "iframe", "object", "embed", "meta", "base", "form"],
    FORBID_ATTR: ["srcdoc"],
  });
}

