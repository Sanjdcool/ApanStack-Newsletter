import { describe, it, expect } from "vitest";

describe("Test Infrastructure", () => {
  it("vitest runs with correct env", () => {
    expect(process.env.DATABASE_URL).toContain("letterstack_test");
  });

  it("path aliases resolve", async () => {
    // Verifies that @/ alias works in the test environment
    const mod = await import("@/tests/helpers/fixtures");
    expect(typeof mod.createTestUser).toBe("function");
  });
});
