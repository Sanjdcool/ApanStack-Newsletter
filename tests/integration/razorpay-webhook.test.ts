/**
 * Integration tests: POST /api/webhooks/razorpay
 *
 * Uses the real test database (letterstack_test) via testPrisma.
 * Signature verification uses real HMAC-SHA256 (no mocking needed —
 * the secret "dummy_razorpay_wh_secret" is in .env.test).
 *
 * Coverage:
 *  - Missing x-razorpay-signature → 400
 *  - Invalid HMAC → 400
 *  - Invalid JSON body → 400
 *  - Idempotency: duplicate event skipped
 *  - payment.captured → PENDING order → PAID with downloadExpiresAt
 *  - payment.failed → no state change (order remains PENDING)
 *  - subscription.activated → subscriber → PAID + ACTIVE
 *  - subscription.cancelled → subscriber subscriptionType → FREE
 *  - subscription.charged → subscriber remains ACTIVE
 */

import { vi, describe, it, expect, beforeAll, afterEach, afterAll } from "vitest";
import { createHmac } from "crypto";

// ── Mock @/lib/prisma to use the test DB ──────────────────────────────────────
vi.mock("@/lib/prisma", async () => {
  const { testPrisma } = await import("@/tests/helpers/db");
  return { default: testPrisma };
});

import { POST } from "@/app/api/webhooks/razorpay/route";
import { testPrisma, cleanupDatabase, disconnectTestDb } from "@/tests/helpers/db";
import {
  createTestUser,
  createTestPublication,
  createTestSubscriber,
  createTestProduct,
  createTestOrder,
} from "@/tests/helpers/fixtures";

// ── HMAC helper — mirrors the logic in the route ──────────────────────────────
// Must match RAZORPAY_WEBHOOK_SECRET in .env.test
const RAZORPAY_TEST_SECRET = "dummy_razorpay_wh_secret";

function signBody(body: string): string {
  return createHmac("sha256", RAZORPAY_TEST_SECRET).update(body).digest("hex");
}

function buildRazorpayRequest(event: object, overrideSig?: string) {
  const body = JSON.stringify(event);
  const sig = overrideSig ?? signBody(body);
  return new Request("http://localhost:3000/api/webhooks/razorpay", {
    method: "POST",
    body,
    headers: {
      "Content-Type": "application/json",
      "x-razorpay-signature": sig,
    },
  });
}

function buildRawRequest(body: string, sig?: string) {
  return new Request("http://localhost:3000/api/webhooks/razorpay", {
    method: "POST",
    body,
    headers: {
      "Content-Type": "application/json",
      ...(sig ? { "x-razorpay-signature": sig } : {}),
    },
  });
}

// ═══════════════════════════════════════════════════════════════════════════════

describe("POST /api/webhooks/razorpay", () => {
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

  // ── Signature validation ──────────────────────────────────────────────────

  it("returns 400 when x-razorpay-signature header is missing", async () => {
    const req = buildRawRequest('{"event":"payment.captured"}');
    const res = await POST(req);
    expect(res.status).toBe(400);
    const body = await res.json();
    expect(body.error).toMatch(/missing/i);
  });

  it("returns 400 when HMAC signature is invalid", async () => {
    const event = { event: "payment.captured", payload: { payment: { entity: { id: "pay_bad" } } } };
    const req = buildRazorpayRequest(event, "000000000000000000000000000000000000000000000000000000000000000000");
    const res = await POST(req);
    expect(res.status).toBe(400);
    const body = await res.json();
    expect(body.error).toBe("Invalid signature");
  });

  it("returns 400 for invalid JSON body (even with valid signature)", async () => {
    const invalidBody = "not-json";
    const req = buildRawRequest(invalidBody, signBody(invalidBody));
    const res = await POST(req);
    expect(res.status).toBe(400);
    const body = await res.json();
    expect(body.error).toMatch(/invalid json/i);
  });

  // ── Idempotency ───────────────────────────────────────────────────────────

  it("returns 200 and skips already-processed events", async () => {
    const eventId = "payment.captured:pay_dup_001";
    await testPrisma.webhookEvent.create({
      data: {
        provider: "razorpay",
        externalEventId: eventId,
        type: "payment.captured",
        payload: {},
      },
    });

    const event = {
      event: "payment.captured",
      payload: { payment: { entity: { id: "pay_dup_001", amount: 49900, currency: "INR", status: "captured", email: "buyer@example.com" } } },
    };
    const req = buildRazorpayRequest(event);
    const res = await POST(req);
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.received).toBe(true);

    // Should still be only one row
    const count = await testPrisma.webhookEvent.count({ where: { externalEventId: eventId } });
    expect(count).toBe(1);
  });

  // ── payment.captured ──────────────────────────────────────────────────────

  it("marks PENDING order as PAID on payment.captured", async () => {
    const user = await testPrisma.user.create({ data: createTestUser() });
    const pub = await testPrisma.publication.create({
      data: createTestPublication(user.id),
    });
    const product = await testPrisma.product.create({
      data: createTestProduct(pub.id, { type: "DIGITAL_DOWNLOAD", status: "LIVE" }),
    });
    const order = await testPrisma.order.create({
      data: createTestOrder(pub.id, product.id, {
        customerEmail: "rzp_buyer@example.com",
        status: "PENDING",
        paymentProvider: "razorpay",
        paidAt: null,
      }),
    });

    const event = {
      event: "payment.captured",
      payload: {
        payment: {
          entity: {
            id: "pay_cap_001",
            amount: 49900,
            currency: "INR",
            status: "captured",
            email: "rzp_buyer@example.com",
          },
        },
      },
    };
    const req = buildRazorpayRequest(event);
    const res = await POST(req);
    expect(res.status).toBe(200);

    const updated = await testPrisma.order.findUnique({ where: { id: order.id } });
    expect(updated?.status).toBe("PAID");
    expect(updated?.paymentId).toBe("pay_cap_001");
    expect(updated?.paidAt).not.toBeNull();

    // downloadExpiresAt should be ~30 days from now
    const daysUntilExpiry =
      (updated!.downloadExpiresAt!.getTime() - Date.now()) / (1000 * 60 * 60 * 24);
    expect(daysUntilExpiry).toBeGreaterThan(29);
    expect(daysUntilExpiry).toBeLessThan(31);
  });

  it("does not change order status on payment.failed", async () => {
    const user = await testPrisma.user.create({ data: createTestUser() });
    const pub = await testPrisma.publication.create({
      data: createTestPublication(user.id),
    });
    const product = await testPrisma.product.create({
      data: createTestProduct(pub.id),
    });
    const order = await testPrisma.order.create({
      data: createTestOrder(pub.id, product.id, {
        customerEmail: "fail_buyer@example.com",
        status: "PENDING",
        paymentProvider: "razorpay",
        paidAt: null,
      }),
    });

    const event = {
      event: "payment.failed",
      payload: {
        payment: {
          entity: {
            id: "pay_fail_001",
            amount: 49900,
            currency: "INR",
            status: "failed",
            email: "fail_buyer@example.com",
            error_description: "Insufficient funds",
          },
        },
      },
    };
    const req = buildRazorpayRequest(event);
    const res = await POST(req);
    expect(res.status).toBe(200);

    // Order should still be PENDING
    const unchanged = await testPrisma.order.findUnique({ where: { id: order.id } });
    expect(unchanged?.status).toBe("PENDING");
  });

  // ── subscription.activated ────────────────────────────────────────────────

  it("activates paid subscription for subscriber on subscription.activated", async () => {
    const owner = await testPrisma.user.create({ data: createTestUser() });
    const pub = await testPrisma.publication.create({
      data: createTestPublication(owner.id),
    });
    const subscriber = await testPrisma.subscriber.create({
      data: createTestSubscriber(pub.id, {
        email: "reader@example.com",
        subscriptionType: "FREE",
        status: "ACTIVE",
      }),
    });

    const event = {
      event: "subscription.activated",
      payload: {
        subscription: {
          entity: {
            id: "rzp_sub_act_001",
            status: "active",
            notes: {
              publicationId: pub.id,
              subscriberEmail: "reader@example.com",
            },
          },
        },
      },
    };
    const req = buildRazorpayRequest(event);
    const res = await POST(req);
    expect(res.status).toBe(200);

    const updated = await testPrisma.subscriber.findUnique({ where: { id: subscriber.id } });
    expect(updated?.subscriptionType).toBe("PAID");
    expect(updated?.stripeSubscriptionId).toBe("rzp_sub_act_001"); // reused field
    expect(updated?.status).toBe("ACTIVE");
  });

  it("does nothing on subscription.activated when notes are missing", async () => {
    const event = {
      event: "subscription.activated",
      payload: {
        subscription: {
          entity: {
            id: "rzp_sub_no_notes",
            status: "active",
            notes: {}, // no publicationId / subscriberEmail
          },
        },
      },
    };
    const req = buildRazorpayRequest(event);
    const res = await POST(req);
    // Should handle gracefully (no crash)
    expect(res.status).toBe(200);
  });

  // ── subscription.charged ──────────────────────────────────────────────────

  it("keeps subscriber ACTIVE on subscription.charged", async () => {
    const owner = await testPrisma.user.create({ data: createTestUser() });
    const pub = await testPrisma.publication.create({
      data: createTestPublication(owner.id),
    });
    const subscriber = await testPrisma.subscriber.create({
      data: createTestSubscriber(pub.id, {
        stripeSubscriptionId: "rzp_sub_chg_001",
        subscriptionType: "PAID",
        status: "ACTIVE",
      }),
    });

    const event = {
      event: "subscription.charged",
      payload: {
        subscription: {
          entity: {
            id: "rzp_sub_chg_001",
            status: "active",
          },
        },
      },
    };
    const req = buildRazorpayRequest(event);
    const res = await POST(req);
    expect(res.status).toBe(200);

    const updated = await testPrisma.subscriber.findUnique({ where: { id: subscriber.id } });
    expect(updated?.status).toBe("ACTIVE");
    expect(updated?.subscriptionType).toBe("PAID");
  });

  // ── subscription.cancelled ────────────────────────────────────────────────

  it("downgrades subscriber to FREE on subscription.cancelled", async () => {
    const owner = await testPrisma.user.create({ data: createTestUser() });
    const pub = await testPrisma.publication.create({
      data: createTestPublication(owner.id),
    });
    const subscriber = await testPrisma.subscriber.create({
      data: createTestSubscriber(pub.id, {
        stripeSubscriptionId: "rzp_sub_can_001",
        subscriptionType: "PAID",
        status: "ACTIVE",
      }),
    });

    const event = {
      event: "subscription.cancelled",
      payload: {
        subscription: {
          entity: {
            id: "rzp_sub_can_001",
            status: "cancelled",
          },
        },
      },
    };
    const req = buildRazorpayRequest(event);
    const res = await POST(req);
    expect(res.status).toBe(200);

    const updated = await testPrisma.subscriber.findUnique({ where: { id: subscriber.id } });
    expect(updated?.subscriptionType).toBe("FREE");
    // Subscriber is still active (not unsubscribed — they just lost paid status)
    expect(updated?.status).toBe("ACTIVE");
    expect(updated?.unsubscribedAt).not.toBeNull();
  });

  // ── Audit log ─────────────────────────────────────────────────────────────

  it("logs every processed event in webhook_events table", async () => {
    const event = {
      event: "payment.failed",
      payload: {
        payment: {
          entity: { id: "pay_log_001", amount: 100, currency: "INR", status: "failed" },
        },
      },
    };
    const req = buildRazorpayRequest(event);
    await POST(req);

    const wh = await testPrisma.webhookEvent.findUnique({
      where: { externalEventId: "payment.failed:pay_log_001" },
    });
    expect(wh).not.toBeNull();
    expect(wh?.provider).toBe("razorpay");
    expect(wh?.type).toBe("payment.failed");
    expect(wh?.error).toBeNull();
  });
});
