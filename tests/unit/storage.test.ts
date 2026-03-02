import { describe, it, expect } from "vitest";
import { buildProductFileKey } from "@/lib/storage";

describe("buildProductFileKey()", () => {
  it("builds correct key path format", () => {
    const key = buildProductFileKey("pub_1", "prod_1", "ebook.pdf");
    expect(key).toBe("products/pub_1/prod_1/ebook.pdf");
  });

  it("sanitizes spaces to underscores", () => {
    const key = buildProductFileKey("pub_1", "prod_1", "my ebook.pdf");
    expect(key).toBe("products/pub_1/prod_1/my_ebook.pdf");
  });

  it("sanitizes path traversal attempt (../)", () => {
    const key = buildProductFileKey("pub_1", "prod_1", "../../../etc/passwd");
    expect(key).not.toContain("../");
    expect(key).not.toContain("etc/passwd");
    expect(key).toContain("products/pub_1/prod_1/");
  });

  it("sanitizes double dots to underscores", () => {
    const key = buildProductFileKey("pub_1", "prod_1", "file..pdf");
    expect(key).not.toContain("..");
  });

  it("sanitizes slashes in filename", () => {
    const key = buildProductFileKey("pub_1", "prod_1", "folder/file.pdf");
    // The slash should be replaced — key should remain within the expected prefix
    const parts = key.split("/");
    expect(parts[0]).toBe("products");
    expect(parts[1]).toBe("pub_1");
    expect(parts[2]).toBe("prod_1");
  });

  it("allows alphanumeric chars, dots, hyphens untouched", () => {
    const key = buildProductFileKey("pub_1", "prod_1", "My-File_v2.0.pdf");
    expect(key).toBe("products/pub_1/prod_1/My-File_v2.0.pdf");
  });

  it("truncates filename to 128 chars after sanitization", () => {
    const longName = "a".repeat(200) + ".pdf";
    const key = buildProductFileKey("pub_1", "prod_1", longName);
    const filename = key.split("/")[3];
    expect(filename.length).toBeLessThanOrEqual(128);
  });

  it("sanitizes unicode / special characters", () => {
    const key = buildProductFileKey("pub_1", "prod_1", "résumé & guide!.pdf");
    // All non-[a-zA-Z0-9._-] chars replaced with underscores
    expect(key).toMatch(/^products\/pub_1\/prod_1\/[a-zA-Z0-9._\-_]+$/);
  });
});
