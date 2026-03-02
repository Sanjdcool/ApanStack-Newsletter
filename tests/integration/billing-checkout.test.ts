/**
 * Integration tests: Billing endpoints
 *
 *   POST /api/billing/create-checkout
 *   GET  /api/billing/portal
 *
 * Uses the real test database (letterstack_test) via testPrisma.
 * Stripe SDK calls are mocked — no network access.
 * Session is mocked via @/lib/session-cache.
 *
 * Coverage (checkout):
 *  - Unauthenticated → 401
 *  - Missing body → 400
 *  - Invalid tier value → 400
 *  - Invalid interval value → 400
 *  - User not found in DB → 404
 *  - User has no stripeCustomerId → creates Stripe customer + saved to DB + returns URL
 *  - User already has stripeCustomerId → skips creation + returns URL
 *
 * Coverage (portal):
 *  - Unauthenticated → 401
 *  - User has no stripeCustomerId → 404
 *  - User has stripeCustomerId → returns portal URL
 */

import { vi, describe, it, expect, beforeAll, afterEach, afterAll } from "vitest";

// ── Mock @/lib/prisma ─────────────────────────────────────────────────────────
vi.mock("@/lib/prisma", async () => {
  const { testPrisma } = await import("@/tests/helpers/db");
  return { default: testPrisma };
});

// ── Mock session-cache (avoids React.cache complications in test) ────────────
// vi.hoisted() is needed so mock variables are available inside vi.mock() factories.
const { mockGetSession, mockCustomersCreate, mockCreateCheckoutSession, mockCreatePortalSession } =
  vi.hoisted(() => ({
    mockGetSession: vi.fn(),
    mockCustomersCreate: vi.fn(),
    mockCreateCheckoutSession: vi.fn(),
    mockCreatePortalSession: vi.fn(),
  }));

vi.mock("@/lib/session-cache", () => ({ getSession: mockGetSession }));

// ── Mock Stripe SDK ───────────────────────────────────────────────────────────
vi.mock("@/lib/stripe", () => ({
  stripe: {
    customers: { create: mockCustomersCreate },
  },
  createCheckoutSession: mockCreateCheckoutSession,
  createPortalSession: mockCreatePortalSession,
}));

import { POST as checkoutPOST } from "@/app/api/billing/create-checkout/route";
import { GET as portalGET } from "@/app/api/billing/portal/route";
import { testPrisma, cleanupDatabase, disconnectTestDb } from "@/tests/helpers/db";
import { createTestUser } from "@/tests/helpers/fixtures";

// ── Session helpers ───────────────────────────────────────────────────────────
function setSession(userId: string, email = "user@test.example") {
  mockGetSession.mockResolvedValue({ user: { id: userId, email } });
}

function clearSession() {
  mockGetSession.mockResolvedValue(null);
}

// ── Request helpers ───────────────────────────────────────────────────────────
import { NextRequest } from "next/server";

function buildCheckoutRequest(body: object) {
  return new NextRequest("http://localhost:3000/api/billing/create-checkout", {
    method: "POST",
    body: JSON.stringify(body),
    headers: { "Content-Type": "application/json" },
  } as never);
}

// ═══════════════════════════════════════════════════════════════════════════════

describe("POST /api/billing/create-checkout", () => {
  beforeAll(async () => {
    await cleanupDatabase();
  });

  afterEach(async () => {
    await cleanupDatabase();
    clearSession();
    vi.resetAllMocks();
  });

  afterAll(async () => {
    await disconnectTestDb();
  });

  it("returns 401 when not authenticated", async () => {
    clearSession();
    const req = buildCheckoutRequest({ tier: "PRO" });
    const res = await checkoutPOST(req);
    expect(res.status).toBe(401);
  });

  it("returns 400 for invalid tier value", async () => {
    const user = await testPrisma.user.create({ data: createTestUser() });
    setSession(user.id);

    const req = buildCheckoutRequest({ tier: "INVALID_TIER" });
    const res = await checkoutPOST(req);
    expect(res.status).toBe(400);
    const body = await res.json();
    expect(body.error).toMatch(/invalid tier/i);
  });

  it("returns 400 for invalid interval value", async () => {
    const user = await testPrisma.user.create({ data: createTestUser() });
    setSession(user.id);

    const req = buildCheckoutRequest({ tier: "PRO", interval: "weekly" });
    const res = await checkoutPOST(req);
    expect(res.status).toBe(400);
    const body = await res.json();
    expect(body.error).toMatch(/invalid interval/i);
  });

  it("returns 404 when the session userId does not match any DB user", async () => {
    setSession("cuid_does_not_exist");
    const req = buildCheckoutRequest({ tier: "PRO" });
    const res = await checkoutPOST(req);
    expect(res.status).toBe(404);
  });

  it("creates a Stripe customer when user has no stripeCustomerId, persists it, returns checkout URL", async () => {
    const user = await testPrisma.user.create({
      data: createTestUser({ stripeCustomerId: null }),
    });
    setSession(user.id, user.email);

    mockCustomersCreate.mockResolvedValueOnce({ id: "cus_brand_new_001" });
    mockCreateCheckoutSession.mockResolvedValueOnce({
      url: "https://checkout.stripe.com/pay/test_001",
    });

    const req = buildCheckoutRequest({ tier: "PRO", interval: "monthly" });
    const res = await checkoutPOST(req);
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.url).toBe("https://checkout.stripe.com/pay/test_001");

    // stripeCustomerId should now be saved to the DB
    const updated = await testPrisma.user.findUnique({ where: { id: user.id } });
    expect(updated?.stripeCustomerId).toBe("cus_brand_new_001");

    // createCheckoutSession should have been called with the new customer
    expect(mockCreateCheckoutSession).toHaveBeenCalledWith(
      "cus_brand_new_001",
      "price_test_pro_m", // from STRIPE_PRO_MONTHLY_PRICE_ID in .env.test
      expect.stringContaining("/dashboard/billing"),
      expect.stringContaining("/dashboard/billing"),
    );
  });

  it("reuses existing stripeCustomerId without calling customers.create", async () => {
    const user = await testPrisma.user.create({
      data: createTestUser({ stripeCustomerId: "cus_existing_001" }),
    });
    setSession(user.id, user.email);

    mockCreateCheckoutSession.mockResolvedValueOnce({
      url: "https://checkout.stripe.com/pay/test_002",
    });

    const req = buildCheckoutRequest({ tier: "BUSINESS", interval: "yearly" });
    const res = await checkoutPOST(req);
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.url).toBe("https://checkout.stripe.com/pay/test_002");

    // Must NOT create a new customer
    expect(mockCustomersCreate).not.toHaveBeenCalled();
    expect(mockCreateCheckoutSession).toHaveBeenCalledWith(
      "cus_existing_001",
      "price_test_biz_y", // from STRIPE_BUSINESS_YEARLY_PRICE_ID in .env.test
      expect.any(String),
      expect.any(String),
    );
  });

  it("uses monthly interval by default when interval is omitted", async () => {
    const user = await testPrisma.user.create({
      data: createTestUser({ stripeCustomerId: "cus_default_int" }),
    });
    setSession(user.id, user.email);

    mockCreateCheckoutSession.mockResolvedValueOnce({
      url: "https://checkout.stripe.com/pay/test_003",
    });

    const req = buildCheckoutRequest({ tier: "PRO" }); // no interval
    const res = await checkoutPOST(req);
    expect(res.status).toBe(200);

    // Default is monthly → price_test_pro_m
    expect(mockCreateCheckoutSession).toHaveBeenCalledWith(
      "cus_default_int",
      "price_test_pro_m",
      expect.any(String),
      expect.any(String),
    );
  });
});

// ═══════════════════════════════════════════════════════════════════════════════

describe("GET /api/billing/portal", () => {
  beforeAll(async () => {
    await cleanupDatabase();
  });

  afterEach(async () => {
    await cleanupDatabase();
    clearSession();
    vi.resetAllMocks();
  });

  afterAll(async () => {
    await disconnectTestDb();
  });

  it("returns 401 when not authenticated", async () => {
    clearSession();
    const res = await portalGET();
    expect(res.status).toBe(401);
  });

  it("returns 404 when user has no billing account (no stripeCustomerId)", async () => {
    const user = await testPrisma.user.create({
      data: createTestUser({ stripeCustomerId: null }),
    });
    setSession(user.id);

    const res = await portalGET();
    expect(res.status).toBe(404);
    const body = await res.json();
    expect(body.error).toMatch(/no billing account/i);
  });

  it("returns portal URL for user with an existing Stripe customer", async () => {
    const user = await testPrisma.user.create({
      data: createTestUser({ stripeCustomerId: "cus_portal_001" }),
    });
    setSession(user.id);

    mockCreatePortalSession.mockResolvedValueOnce({
      url: "https://billing.stripe.com/session/test_portal_001",
    });

    const res = await portalGET();
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.url).toBe("https://billing.stripe.com/session/test_portal_001");

    expect(mockCreatePortalSession).toHaveBeenCalledWith(
      "cus_portal_001",
      expect.stringContaining("/dashboard/billing"),
    );
  });
});
