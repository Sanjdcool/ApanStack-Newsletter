/**
 * Integration tests: POST /api/webhooks/stripe
 *
 * Uses the real test database (letterstack_test) via testPrisma.
 * All Stripe SDK calls are mocked — no network access.
 *
 * Coverage:
 *  - Signature validation (missing / invalid)
 *  - Idempotency guard (duplicate event.id)
 *  - checkout.session.completed (subscription mode) → user tier upgrade
 *  - checkout.session.completed (payment mode) → order PENDING → PAID
 *  - invoice.paid → user tier synced
 *  - customer.subscription.updated → user tier changed
 *  - customer.subscription.deleted → user → FREE, subscriber → UNSUBSCRIBED
 *  - Unknown event type → 200 silently acknowledged
 */

import { vi, describe, it, expect, beforeAll, afterEach, afterAll } from "vitest";

// ── Mock @/lib/prisma to use the test DB ──────────────────────────────────────
vi.mock("@/lib/prisma", async () => {
  const { testPrisma } = await import("@/tests/helpers/db");
  return { default: testPrisma };
});

// ── Mock Stripe SDK ───────────────────────────────────────────────────────────
// vi.hoisted() ensures these mocks are available inside the vi.mock() factory
// even though vi.mock() calls are hoisted to the top of the file.
const { mockConstructEvent, mockRetrieveSubscription } = vi.hoisted(() => ({
  mockConstructEvent: vi.fn(),
  mockRetrieveSubscription: vi.fn(),
}));

vi.mock("@/lib/stripe", () => ({
  stripe: {
    webhooks: { constructEvent: mockConstructEvent },
    subscriptions: { retrieve: mockRetrieveSubscription },
    customers: { create: vi.fn() },
  },
  createCheckoutSession: vi.fn(),
  createPortalSession: vi.fn(),
}));

// ── Imports (after mock declarations) ────────────────────────────────────────
import { POST } from "@/app/api/webhooks/stripe/route";
import { testPrisma, cleanupDatabase, disconnectTestDb } from "@/tests/helpers/db";
import {
  createTestUser,
  createTestPublication,
  createTestSubscriber,
  createTestProduct,
  createTestOrder,
} from "@/tests/helpers/fixtures";

// ── Helper: build a Request with stripe-signature header ─────────────────────
function buildStripeRequest(body: string, sig = "sig_test") {
  return new Request("http://localhost:3000/api/webhooks/stripe", {
    method: "POST",
    body,
    headers: {
      "Content-Type": "application/json",
      "stripe-signature": sig,
    },
  });
}

// ── Helper: build a minimal fake Stripe event ────────────────────────────────
function fakeEvent(id: string, type: string, obj: object) {
  return { id, type, data: { object: obj } };
}

// ═══════════════════════════════════════════════════════════════════════════════

describe("POST /api/webhooks/stripe", () => {
  beforeAll(async () => {
    await cleanupDatabase();
  });

  afterEach(async () => {
    await cleanupDatabase();
    vi.resetAllMocks();
  });

  afterAll(async () => {
    await disconnectTestDb();
  });

  // ── Authentication / signature ────────────────────────────────────────────

  it("returns 400 when stripe-signature header is missing", async () => {
    const req = new Request("http://localhost:3000/api/webhooks/stripe", {
      method: "POST",
      body: "{}",
    });
    const res = await POST(req);
    expect(res.status).toBe(400);
    const body = await res.json();
    expect(body.error).toMatch(/missing stripe-signature/i);
  });

  it("returns 400 when constructEvent throws (invalid signature)", async () => {
    mockConstructEvent.mockImplementationOnce(() => {
      throw new Error("No match");
    });
    const req = buildStripeRequest("{}", "bad_sig");
    const res = await POST(req);
    expect(res.status).toBe(400);
    const body = await res.json();
    expect(body.error).toBe("Invalid signature");
  });

  // ── Idempotency ───────────────────────────────────────────────────────────

  it("returns 200 and skips processing for a duplicate event id", async () => {
    // Pre-seed an already-processed webhook event
    await testPrisma.webhookEvent.create({
      data: {
        provider: "stripe",
        externalEventId: "evt_dup_001",
        type: "checkout.session.completed",
        payload: {},
      },
    });

    mockConstructEvent.mockReturnValueOnce(
      fakeEvent("evt_dup_001", "checkout.session.completed", {})
    );

    const req = buildStripeRequest("{}");
    const res = await POST(req);
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.received).toBe(true);

    // Must not create a second webhook_events row
    const count = await testPrisma.webhookEvent.count({
      where: { externalEventId: "evt_dup_001" },
    });
    expect(count).toBe(1);
  });

  // ── checkout.session.completed — subscription mode ────────────────────────

  it("upgrades user tier to PRO on checkout.session.completed (subscription)", async () => {
    const user = await testPrisma.user.create({
      data: createTestUser({ stripeCustomerId: "cus_upg_001", subscriptionTier: "FREE" }),
    });

    // The route calls stripe.subscriptions.retrieve to resolve the tier
    mockRetrieveSubscription.mockResolvedValueOnce({
      items: { data: [{ price: { id: "price_test_pro_m" } }] },
    });

    mockConstructEvent.mockReturnValueOnce(
      fakeEvent("evt_cs_sub_001", "checkout.session.completed", {
        customer: "cus_upg_001",
        mode: "subscription",
        subscription: "sub_test_001",
        customer_details: null,
      })
    );

    const res = await POST(buildStripeRequest("{}"));
    expect(res.status).toBe(200);

    const updated = await testPrisma.user.findUnique({ where: { id: user.id } });
    expect(updated?.subscriptionTier).toBe("PRO");

    // Webhook event must be logged
    const wh = await testPrisma.webhookEvent.findUnique({
      where: { externalEventId: "evt_cs_sub_001" },
    });
    expect(wh).not.toBeNull();
    expect(wh?.type).toBe("checkout.session.completed");
    expect(wh?.error).toBeNull();
  });

  it("upgrades user tier to BUSINESS on checkout.session.completed (subscription)", async () => {
    await testPrisma.user.create({
      data: createTestUser({ stripeCustomerId: "cus_upg_biz", subscriptionTier: "PRO" }),
    });

    mockRetrieveSubscription.mockResolvedValueOnce({
      items: { data: [{ price: { id: "price_test_biz_m" } }] },
    });

    mockConstructEvent.mockReturnValueOnce(
      fakeEvent("evt_cs_biz_001", "checkout.session.completed", {
        customer: "cus_upg_biz",
        mode: "subscription",
        subscription: "sub_biz_001",
        customer_details: null,
      })
    );

    const res = await POST(buildStripeRequest("{}"));
    expect(res.status).toBe(200);

    const updated = await testPrisma.user.findFirst({
      where: { stripeCustomerId: "cus_upg_biz" },
    });
    expect(updated?.subscriptionTier).toBe("BUSINESS");
  });

  // ── checkout.session.completed — payment mode ─────────────────────────────

  it("marks PENDING order as PAID on checkout.session.completed (payment)", async () => {
    const user = await testPrisma.user.create({ data: createTestUser() });
    const pub = await testPrisma.publication.create({
      data: createTestPublication(user.id),
    });
    const product = await testPrisma.product.create({
      data: createTestProduct(pub.id, { type: "DIGITAL_DOWNLOAD", status: "LIVE" }),
    });
    const order = await testPrisma.order.create({
      data: createTestOrder(pub.id, product.id, {
        customerEmail: "buyer@test.example",
        status: "PENDING",
        paymentProvider: "stripe",
        paidAt: null,
      }),
    });

    mockConstructEvent.mockReturnValueOnce(
      fakeEvent("evt_cs_pay_001", "checkout.session.completed", {
        customer: null,
        mode: "payment",
        payment_intent: "pi_test_001",
        customer_details: { email: "buyer@test.example" },
      })
    );

    const res = await POST(buildStripeRequest("{}"));
    expect(res.status).toBe(200);

    const updated = await testPrisma.order.findUnique({ where: { id: order.id } });
    expect(updated?.status).toBe("PAID");
    expect(updated?.paymentId).toBe("pi_test_001");
    expect(updated?.paidAt).not.toBeNull();
    // downloadExpiresAt should be ~30 days from now
    expect(updated?.downloadExpiresAt).not.toBeNull();
    const daysUntilExpiry =
      (updated!.downloadExpiresAt!.getTime() - Date.now()) / (1000 * 60 * 60 * 24);
    expect(daysUntilExpiry).toBeGreaterThan(29);
    expect(daysUntilExpiry).toBeLessThan(31);
  });

  it("does not affect PAID orders on payment checkout.session.completed", async () => {
    const user = await testPrisma.user.create({ data: createTestUser() });
    const pub = await testPrisma.publication.create({
      data: createTestPublication(user.id),
    });
    const product = await testPrisma.product.create({
      data: createTestProduct(pub.id, { type: "DIGITAL_DOWNLOAD", status: "LIVE" }),
    });
    // Order is already PAID — should not be touched
    await testPrisma.order.create({
      data: createTestOrder(pub.id, product.id, {
        customerEmail: "alreadypaid@test.example",
        status: "PAID",
        paymentProvider: "stripe",
      }),
    });

    mockConstructEvent.mockReturnValueOnce(
      fakeEvent("evt_cs_noop_001", "checkout.session.completed", {
        customer: null,
        mode: "payment",
        payment_intent: "pi_noop_001",
        customer_details: { email: "alreadypaid@test.example" },
      })
    );

    const res = await POST(buildStripeRequest("{}"));
    expect(res.status).toBe(200);

    const stillPaid = await testPrisma.order.findFirst({
      where: { customerEmail: "alreadypaid@test.example" },
    });
    // PAID orders should not be overwritten (updateMany only targets PENDING)
    expect(stillPaid?.status).toBe("PAID");
  });

  // ── invoice.paid ──────────────────────────────────────────────────────────

  it("keeps user tier in sync on invoice.paid", async () => {
    const user = await testPrisma.user.create({
      data: createTestUser({ stripeCustomerId: "cus_inv_001", subscriptionTier: "FREE" }),
    });

    mockRetrieveSubscription.mockResolvedValueOnce({
      items: { data: [{ price: { id: "price_test_pro_y" } }] },
    });

    mockConstructEvent.mockReturnValueOnce(
      fakeEvent("evt_inv_paid_001", "invoice.paid", {
        customer: "cus_inv_001",
        subscription: "sub_inv_001",
      })
    );

    const res = await POST(buildStripeRequest("{}"));
    expect(res.status).toBe(200);

    const updated = await testPrisma.user.findUnique({ where: { id: user.id } });
    expect(updated?.subscriptionTier).toBe("PRO");
  });

  // ── customer.subscription.updated ────────────────────────────────────────

  it("updates user tier on customer.subscription.updated", async () => {
    await testPrisma.user.create({
      data: createTestUser({ stripeCustomerId: "cus_upd_001", subscriptionTier: "PRO" }),
    });

    mockConstructEvent.mockReturnValueOnce(
      fakeEvent("evt_sub_upd_001", "customer.subscription.updated", {
        id: "sub_upd_001",
        customer: "cus_upd_001",
        items: { data: [{ price: { id: "price_test_biz_y" } }] },
      })
    );

    const res = await POST(buildStripeRequest("{}"));
    expect(res.status).toBe(200);

    const updated = await testPrisma.user.findFirst({
      where: { stripeCustomerId: "cus_upd_001" },
    });
    expect(updated?.subscriptionTier).toBe("BUSINESS");
  });

  it("downgrades to FREE when subscription.updated has unknown price", async () => {
    await testPrisma.user.create({
      data: createTestUser({ stripeCustomerId: "cus_unk_001", subscriptionTier: "PRO" }),
    });

    mockConstructEvent.mockReturnValueOnce(
      fakeEvent("evt_sub_unk_001", "customer.subscription.updated", {
        id: "sub_unk_001",
        customer: "cus_unk_001",
        // Unknown price → tierFromPriceId returns FREE
        items: { data: [{ price: { id: "price_unknown_xyz" } }] },
      })
    );

    const res = await POST(buildStripeRequest("{}"));
    expect(res.status).toBe(200);

    const updated = await testPrisma.user.findFirst({
      where: { stripeCustomerId: "cus_unk_001" },
    });
    expect(updated?.subscriptionTier).toBe("FREE");
  });

  // ── customer.subscription.deleted ────────────────────────────────────────

  it("downgrades user to FREE and downgrades subscriber to FREE+ACTIVE on subscription.deleted", async () => {
    const user = await testPrisma.user.create({
      data: createTestUser({ stripeCustomerId: "cus_del_001", subscriptionTier: "PRO" }),
    });
    const pub = await testPrisma.publication.create({
      data: createTestPublication(user.id),
    });
    const subscriber = await testPrisma.subscriber.create({
      data: createTestSubscriber(pub.id, {
        stripeSubscriptionId: "sub_del_001",
        status: "ACTIVE",
      }),
    });

    mockConstructEvent.mockReturnValueOnce(
      fakeEvent("evt_sub_del_001", "customer.subscription.deleted", {
        id: "sub_del_001",
        customer: "cus_del_001",
        items: { data: [] },
      })
    );

    const res = await POST(buildStripeRequest("{}"));
    expect(res.status).toBe(200);

    const updatedUser = await testPrisma.user.findUnique({ where: { id: user.id } });
    expect(updatedUser?.subscriptionTier).toBe("FREE");

    const updatedSub = await testPrisma.subscriber.findUnique({
      where: { id: subscriber.id },
    });
    expect(updatedSub?.subscriptionType).toBe("FREE");
    expect(updatedSub?.status).toBe("ACTIVE");
    expect(updatedSub?.stripeSubscriptionId).toBeNull();
    expect(updatedSub?.unsubscribedAt).toBeNull();
  });

  // ── Error capture ─────────────────────────────────────────────────────────

  it("logs webhook event with error when handler throws, still returns 200", async () => {
    // Use customer.subscription.updated with a missing `items` field.
    // handleSubscriptionUpdated accesses `subscription.items.data[0]` without
    // optional chaining on `.items`, so it throws a TypeError that propagates
    // to the outer try-catch and is captured in webhookEvent.error.
    // (contrast: invoice.paid errors are swallowed by resolveTierFromSubscription)
    mockConstructEvent.mockReturnValueOnce(
      fakeEvent("evt_err_001", "customer.subscription.updated", {
        id: "sub_err_001",
        customer: "cus_err_001",
        // intentionally omitting `items` — triggers TypeError in handler
      })
    );

    const res = await POST(buildStripeRequest("{}"));
    // Always 200 — Stripe must not retry
    expect(res.status).toBe(200);

    // Webhook event must be logged with the error message
    const wh = await testPrisma.webhookEvent.findUnique({
      where: { externalEventId: "evt_err_001" },
    });
    expect(wh).not.toBeNull();
    expect(wh?.error).toBeTruthy();
  });

  // ── Unknown event ─────────────────────────────────────────────────────────

  it("returns 200 for unknown event type without error", async () => {
    mockConstructEvent.mockReturnValueOnce(
      fakeEvent("evt_unknown_001", "payment_intent.created", { id: "pi_unknown" })
    );

    const res = await POST(buildStripeRequest("{}"));
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.received).toBe(true);

    const wh = await testPrisma.webhookEvent.findUnique({
      where: { externalEventId: "evt_unknown_001" },
    });
    expect(wh?.error).toBeNull();
  });
});
