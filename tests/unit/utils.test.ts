import { describe, it, expect } from "vitest";
import { formatDate, formatCurrency, generateSlug, truncate, cn } from "@/lib/utils";

describe("generateSlug()", () => {
  it("lowercases and trims", () => {
    expect(generateSlug("  Hello World  ")).toBe("hello-world");
  });

  it("replaces spaces with hyphens", () => {
    expect(generateSlug("my newsletter title")).toBe("my-newsletter-title");
  });

  it("removes special characters", () => {
    expect(generateSlug("Hello, World! & More")).toBe("hello-world-more");
  });

  it("collapses multiple hyphens", () => {
    expect(generateSlug("hello---world")).toBe("hello-world");
  });

  it("strips leading and trailing hyphens", () => {
    expect(generateSlug("--hello world--")).toBe("hello-world");
  });

  it("handles numbers", () => {
    expect(generateSlug("Newsletter 2024")).toBe("newsletter-2024");
  });

  it("handles empty string", () => {
    expect(generateSlug("")).toBe("");
  });

  it("handles already-valid slug", () => {
    expect(generateSlug("my-newsletter")).toBe("my-newsletter");
  });
});

describe("formatCurrency()", () => {
  it("formats cents to USD string", () => {
    expect(formatCurrency(999)).toBe("$9.99");
  });

  it("formats 0 cents", () => {
    expect(formatCurrency(0)).toBe("$0.00");
  });

  it("formats large amounts", () => {
    expect(formatCurrency(100000)).toBe("$1,000.00");
  });

  it("formats exactly 1 dollar", () => {
    expect(formatCurrency(100)).toBe("$1.00");
  });
});

describe("formatDate()", () => {
  it("formats a Date object to readable string", () => {
    const result = formatDate(new Date("2024-01-15"));
    // Should contain both the month and the year
    expect(result).toContain("2024");
    expect(result).toMatch(/Jan|January/);
  });

  it("formats an ISO string", () => {
    const result = formatDate("2024-06-01");
    expect(result).toContain("2024");
  });
});

describe("truncate()", () => {
  it("truncates strings longer than the limit", () => {
    const result = truncate("Hello, world!", 5);
    expect(result).toBe("Hello...");
  });

  it("does not truncate strings at or below the limit", () => {
    expect(truncate("Hello", 5)).toBe("Hello");
    expect(truncate("Hi", 5)).toBe("Hi");
  });

  it("handles empty string", () => {
    expect(truncate("", 10)).toBe("");
  });
});

describe("cn()", () => {
  it("merges class names", () => {
    expect(cn("px-4", "py-2")).toBe("px-4 py-2");
  });

  it("handles conditional classes", () => {
    expect(cn("base", false && "hidden", "visible")).toBe("base visible");
  });

  it("deduplicates conflicting tailwind classes (last wins)", () => {
    // tailwind-merge behaviour: later class wins
    expect(cn("px-4", "px-8")).toBe("px-8");
  });
});
