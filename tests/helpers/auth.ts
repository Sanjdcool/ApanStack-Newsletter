import { vi } from "vitest";
import { auth } from "@/lib/auth";
import type { SubscriptionTier } from "@prisma/client";

interface MockSessionOptions {
  userId?: string;
  email?: string;
  name?: string;
  tier?: SubscriptionTier;
}

/**
 * Configure the mocked `auth()` to return a session for the given user.
 * Call this at the top of any test that needs an authenticated context.
 *
 * @example
 * ```ts
 * import { mockSession, clearSession } from "@/tests/helpers/auth";
 * beforeEach(() => mockSession({ userId: "user_1", tier: "PRO" }));
 * afterEach(() => clearSession());
 * ```
 */
export function mockSession(opts: MockSessionOptions = {}) {
  const {
    userId = "test-user-id",
    email = "test@letterstack.test",
    name = "Test User",
    tier = "FREE" as SubscriptionTier,
  } = opts;

  const session = {
    user: { id: userId, email, name, subscriptionTier: tier },
    expires: new Date(Date.now() + 86400_000).toISOString(),
  };

  // vi.mocked() gives type-safe access to the mock set up in tests/setup.ts
  vi.mocked(auth).mockResolvedValue(session as never);

  return session;
}

/**
 * Reset `auth()` to return `null` (unauthenticated).
 */
export function clearSession() {
  vi.mocked(auth).mockResolvedValue(null as never);
}

/**
 * Spy on `auth()` to capture calls and return the given session.
 * Useful when you want to assert that auth was called.
 */
export function spyOnAuth(opts: MockSessionOptions = {}) {
  const session = mockSession(opts);
  return { spy: vi.mocked(auth), session };
}
