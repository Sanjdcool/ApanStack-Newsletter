import { describe, it, expect } from "vitest";
import { generateUnsubscribeToken } from "@/lib/tokens";

describe("generateUnsubscribeToken", () => {
  it("returns a string", () => {
    const token = generateUnsubscribeToken();
    expect(typeof token).toBe("string");
  });

  it("returns exactly 64 characters", () => {
    const token = generateUnsubscribeToken();
    expect(token).toHaveLength(64);
  });

  it("contains only lowercase hex characters", () => {
    const token = generateUnsubscribeToken();
    expect(token).toMatch(/^[0-9a-f]{64}$/);
  });

  it("generates unique tokens on each call", () => {
    const a = generateUnsubscribeToken();
    const b = generateUnsubscribeToken();
    expect(a).not.toBe(b);
  });

  it("generates consistent format across many calls", () => {
    for (let i = 0; i < 10; i++) {
      const token = generateUnsubscribeToken();
      expect(token).toHaveLength(64);
      expect(token).toMatch(/^[0-9a-f]{64}$/);
    }
  });
});
