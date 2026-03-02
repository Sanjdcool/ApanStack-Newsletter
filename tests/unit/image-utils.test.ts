import { describe, it, expect } from "vitest";
import { extractFirstImage, generateGradientPlaceholder } from "@/lib/image-utils";

describe("extractFirstImage()", () => {
  it("extracts src from a simple img tag", () => {
    const html = '<p><img src="https://example.com/photo.jpg" alt="photo" /></p>';
    expect(extractFirstImage(html)).toBe("https://example.com/photo.jpg");
  });

  it("extracts src when using double quotes", () => {
    const html = '<img src="https://cdn.example.com/image.png">';
    expect(extractFirstImage(html)).toBe("https://cdn.example.com/image.png");
  });

  it("extracts src when using single quotes", () => {
    const html = "<img src='https://example.com/img.webp'>";
    expect(extractFirstImage(html)).toBe("https://example.com/img.webp");
  });

  it("extracts background-image URL from style attribute", () => {
    const html =
      '<div style="background-image: url(\'https://example.com/bg.jpg\')">text</div>';
    expect(extractFirstImage(html)).toBe("https://example.com/bg.jpg");
  });

  it("returns null for HTML with no images", () => {
    expect(extractFirstImage("<p>Just text, no images.</p>")).toBeNull();
  });

  it("returns null for null input", () => {
    expect(extractFirstImage(null)).toBeNull();
  });

  it("returns null for empty string", () => {
    expect(extractFirstImage("")).toBeNull();
  });

  it("picks the FIRST image when multiple exist", () => {
    const html =
      '<img src="https://example.com/first.jpg">' +
      '<img src="https://example.com/second.jpg">';
    expect(extractFirstImage(html)).toBe("https://example.com/first.jpg");
  });
});

describe("generateGradientPlaceholder()", () => {
  it("returns a linear-gradient CSS string", () => {
    const result = generateGradientPlaceholder("test-seed");
    expect(result).toMatch(/^linear-gradient\(/);
  });

  it("returns hsl colors", () => {
    const result = generateGradientPlaceholder("seed123");
    expect(result).toMatch(/hsl\(/);
  });

  it("is deterministic — same seed returns same gradient", () => {
    const a = generateGradientPlaceholder("fixed-seed");
    const b = generateGradientPlaceholder("fixed-seed");
    expect(a).toBe(b);
  });

  it("different seeds produce different gradients", () => {
    const a = generateGradientPlaceholder("seed-1");
    const b = generateGradientPlaceholder("seed-2");
    // Very unlikely to be equal
    expect(a).not.toBe(b);
  });
});
