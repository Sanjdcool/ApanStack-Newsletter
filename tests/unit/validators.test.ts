import { describe, it, expect } from "vitest";
import {
  emailSchema,
  slugSchema,
  paginationSchema,
  cuidSchema,
  subjectLineSchema,
  gdprConsentSchema,
} from "@/lib/validators";

describe("emailSchema", () => {
  it("accepts a valid email", () => {
    expect(emailSchema.parse("User@Example.COM")).toBe("user@example.com");
  });

  it("lowercases the email (transform runs after validation)", () => {
    // emailSchema validates email format first, THEN transforms — so input must
    // already be a valid email string (no leading/trailing spaces)
    expect(emailSchema.parse("HELLO@WORLD.COM")).toBe("hello@world.com");
  });

  it("rejects invalid email", () => {
    expect(() => emailSchema.parse("not-an-email")).toThrow();
  });

  it("rejects email over 255 characters", () => {
    const long = "a".repeat(250) + "@b.com";
    expect(() => emailSchema.parse(long)).toThrow();
  });
});

describe("slugSchema", () => {
  it("accepts valid slug", () => {
    expect(slugSchema.parse("my-newsletter-2024")).toBe("my-newsletter-2024");
  });

  it("accepts slug with numbers", () => {
    expect(slugSchema.parse("abc123")).toBe("abc123");
  });

  it("rejects uppercase letters", () => {
    expect(() => slugSchema.parse("My-Newsletter")).toThrow();
  });

  it("rejects spaces", () => {
    expect(() => slugSchema.parse("my newsletter")).toThrow();
  });

  it("rejects special characters", () => {
    expect(() => slugSchema.parse("my_newsletter!")).toThrow();
  });

  it("rejects empty string", () => {
    expect(() => slugSchema.parse("")).toThrow();
  });

  it("rejects slug over 100 characters", () => {
    const long = "a".repeat(101);
    expect(() => slugSchema.parse(long)).toThrow();
  });
});

describe("paginationSchema", () => {
  it("coerces string numbers to integers", () => {
    const result = paginationSchema.parse({ page: "2", limit: "50" });
    expect(result.page).toBe(2);
    expect(result.limit).toBe(50);
  });

  it("defaults to page=1, limit=20", () => {
    const result = paginationSchema.parse({});
    expect(result.page).toBe(1);
    expect(result.limit).toBe(20);
  });

  it("rejects page=0", () => {
    expect(() => paginationSchema.parse({ page: 0 })).toThrow();
  });

  it("rejects limit > 100", () => {
    expect(() => paginationSchema.parse({ limit: 101 })).toThrow();
  });

  it("rejects limit < 1", () => {
    expect(() => paginationSchema.parse({ limit: 0 })).toThrow();
  });
});

describe("cuidSchema", () => {
  it("accepts a valid cuid", () => {
    expect(cuidSchema.parse("clh1234567890abcdef")).toBe("clh1234567890abcdef");
  });

  it("rejects empty string", () => {
    expect(() => cuidSchema.parse("")).toThrow();
  });

  it("rejects non-cuid string", () => {
    expect(() => cuidSchema.parse("not-a-uuid")).toThrow();
  });
});

describe("subjectLineSchema", () => {
  it("accepts a valid subject line", () => {
    expect(subjectLineSchema.parse("  Hello World  ")).toBe("Hello World");
  });

  it("trims whitespace", () => {
    expect(subjectLineSchema.parse(" Weekly Digest ")).toBe("Weekly Digest");
  });

  it("rejects empty string", () => {
    expect(() => subjectLineSchema.parse("")).toThrow();
  });

  it("rejects subject over 200 characters", () => {
    const long = "a".repeat(201);
    expect(() => subjectLineSchema.parse(long)).toThrow();
  });

  it("accepts exactly 200 characters", () => {
    const exact = "a".repeat(200);
    expect(subjectLineSchema.parse(exact)).toBe(exact);
  });
});

describe("gdprConsentSchema", () => {
  it("accepts { gdprConsent: true }", () => {
    expect(() => gdprConsentSchema.parse({ gdprConsent: true })).not.toThrow();
  });

  it("rejects { gdprConsent: false }", () => {
    expect(() => gdprConsentSchema.parse({ gdprConsent: false })).toThrow();
  });

  it("rejects missing gdprConsent field", () => {
    expect(() => gdprConsentSchema.parse({})).toThrow();
  });
});
