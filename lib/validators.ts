import { z } from "zod";

/**
 * Shared Zod validation schemas — single source of truth for input validation.
 */

export const emailSchema = z
  .string()
  .email("Invalid email address")
  .max(255, "Email must be under 255 characters")
  .transform((v) => v.toLowerCase().trim());

export const slugSchema = z
  .string()
  .regex(/^[a-z0-9-]+$/, "Slug must contain only lowercase letters, numbers, and hyphens")
  .min(1, "Slug is required")
  .max(100, "Slug must be under 100 characters");

export const paginationSchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
});

export const cuidSchema = z.string().cuid("Invalid ID format");

export const subjectLineSchema = z
  .string()
  .min(1, "Subject line is required")
  .max(200, "Subject line must be under 200 characters")
  .trim();

export const gdprConsentSchema = z.object({
  gdprConsent: z.literal(true, {
    errorMap: () => ({ message: "GDPR consent is required" }),
  }),
});
