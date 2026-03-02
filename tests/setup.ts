import "@testing-library/jest-dom/vitest";
import { vi } from "vitest";

// ---------- Mock next/navigation ----------
vi.mock("next/navigation", () => ({
  useRouter: () => ({
    push: vi.fn(),
    replace: vi.fn(),
    refresh: vi.fn(),
    back: vi.fn(),
    prefetch: vi.fn(),
  }),
  usePathname: () => "/",
  useSearchParams: () => new URLSearchParams(),
  redirect: vi.fn(),
  notFound: vi.fn(),
}));

// ---------- Mock next/headers ----------
vi.mock("next/headers", () => ({
  cookies: () => ({
    get: vi.fn(),
    set: vi.fn(),
    delete: vi.fn(),
  }),
  headers: () => new Headers(),
}));

// ---------- Mock next-auth (default: unauthenticated) ----------
// Individual tests override via `mockSession()` from tests/helpers/auth.ts
vi.mock("@/lib/auth", () => ({
  auth: vi.fn().mockResolvedValue(null),
  signIn: vi.fn(),
  signOut: vi.fn(),
  handlers: { GET: vi.fn(), POST: vi.fn() },
}));

// ---------- Mock lib/prisma (tests use the test client from helpers/db.ts) ----------
vi.mock("@/lib/prisma", () => {
  // Individual tests import and control the test prisma client directly
  return { default: {} };
});
