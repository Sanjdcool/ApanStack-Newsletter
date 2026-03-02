import { describe, expect, it } from "vitest";
import { sanitizeForRender } from "@/lib/sanitize-html";

describe("sanitizeForRender", () => {
  it("removes script tags", () => {
    const dirty = '<p>Hello</p><script>alert("xss")</script><p>World</p>';
    const clean = sanitizeForRender(dirty);

    expect(clean).toContain("<p>Hello</p>");
    expect(clean).toContain("<p>World</p>");
    expect(clean.toLowerCase()).not.toContain("<script");
  });

  it("removes inline event handlers", () => {
    const dirty = '<img src="https://example.com/a.png" onerror="alert(1)" />';
    const clean = sanitizeForRender(dirty);

    expect(clean).toContain('src="https://example.com/a.png"');
    expect(clean.toLowerCase()).not.toContain("onerror");
  });

  it("removes javascript protocol urls including unquoted href", () => {
    const dirty = '<a href=javascript:alert(1)>click</a>';
    const clean = sanitizeForRender(dirty);

    expect(clean).toContain(">click</a>");
    expect(clean.toLowerCase()).not.toContain("javascript:");
  });

  it("removes iframe and srcdoc payloads", () => {
    const dirty = '<iframe srcdoc="<script>alert(1)</script>" src="https://safe.example"></iframe>';
    const clean = sanitizeForRender(dirty);

    expect(clean.toLowerCase()).not.toContain("<iframe");
    expect(clean.toLowerCase()).not.toContain("srcdoc");
  });
});

