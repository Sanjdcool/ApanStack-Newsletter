/**
 * B02 T1.6 - Stripe webhook event sweep
 *
 * Validates that the Stripe webhook route handles core Stripe events
 * without recording unhandled errors in webhookEvent.error.
 */

import { describe, it, expect, beforeAll, afterEach, afterAll, vi } from "vitest";

vi.mock("@/lib/prisma", async () => {
  const { testPrisma } = await import("@/tests/helpers/db");
  return { default: testPrisma };
});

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

import { POST } from "@/app/api/webhooks/stripe/route";
import { cleanupDatabase, disconnectTestDb, testPrisma } from "@/tests/helpers/db";
import {
  createTestOrder,
  createTestProduct,
  createTestPublication,
  createTestSubscriber,
  createTestUser,
} from "@/tests/helpers/fixtures";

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

function fakeEvent(id: string, type: string, obj: object) {
  return { id, type, data: { object: obj } };
}

describe("B02 T1.6 - Stripe webhook sweep", () => {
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

  it("handles required Stripe event types without unhandled errors", async () => {
    const creator = await testPrisma.user.create({
      data: createTestUser({ stripeCustomerId: "cus_t16_creator_001" }),
    });
    const reader = await testPrisma.user.create({ data: createTestUser() });

    const publication = await testPrisma.publication.create({
      data: createTestPublication(creator.id),
    });

    const subscriptionProduct = await testPrisma.product.create({
      data: createTestProduct(publication.id, {
        type: "SUBSCRIPTION",
        status: "LIVE",
        stripePriceId: "price_t16_sub_001",
      }),
    });

    const downloadProduct = await testPrisma.product.create({
      data: createTestProduct(publication.id, {
        type: "DIGITAL_DOWNLOAD",
        status: "LIVE",
        stripePriceId: "price_t16_digital_001",
      }),
    });

    const subscriber = await testPrisma.subscriber.create({
      data: createTestSubscriber(publication.id, {
        email: reader.email,
        status: "ACTIVE",
        subscriptionType: "FREE",
      }),
    });

    const pendingOrder = await testPrisma.order.create({
      data: createTestOrder(publication.id, downloadProduct.id, {
        customerEmail: reader.email.toLowerCase(),
        status: "PENDING",
        paymentProvider: "stripe",
        paidAt: null,
      }),
    });

    const knownEvents = [
      {
        id: "evt_t16_checkout_sub_001",
        type: "checkout.session.completed",
        object: {
          customer: "cus_t16_creator_001",
          mode: "subscription",
          subscription: "sub_t16_reader_001",
          metadata: {
            publicationId: publication.id,
            subscriberId: subscriber.id,
            productId: subscriptionProduct.id,
            userId: reader.id,
            upgradeToType: "PAID",
          },
        },
      },
      {
        id: "evt_t16_checkout_pay_001",
        type: "checkout.session.completed",
        object: {
          mode: "payment",
          payment_intent: "pi_t16_001",
          metadata: { orderId: pendingOrder.id },
          customer_details: { email: reader.email.toLowerCase() },
        },
      },
      {
        id: "evt_t16_invoice_paid_001",
        type: "invoice.paid",
        object: {
          customer: "cus_t16_creator_001",
          subscription: "sub_t16_creator_001",
        },
      },
      {
        id: "evt_t16_invoice_failed_001",
        type: "invoice.payment_failed",
        object: {
          customer: "cus_t16_creator_001",
          subscription: "sub_t16_creator_001",
        },
      },
      {
        id: "evt_t16_sub_updated_001",
        type: "customer.subscription.updated",
        object: {
          id: "sub_t16_creator_001",
          customer: "cus_t16_creator_001",
          items: { data: [{ price: { id: "price_test_pro_m" } }] },
        },
      },
      {
        id: "evt_t16_sub_deleted_001",
        type: "customer.subscription.deleted",
        object: {
          id: "sub_t16_reader_001",
          customer: "cus_t16_creator_001",
          items: { data: [] },
        },
      },
    ] as const;

    mockRetrieveSubscription.mockResolvedValue({
      items: { data: [{ price: { id: "price_test_pro_m" } }] },
    });

    for (const event of knownEvents) {
      mockConstructEvent.mockReturnValueOnce(
        fakeEvent(event.id, event.type, event.object),
      );

      const res = await POST(buildStripeRequest("{}"));
      expect(res.status).toBe(200);
    }

    const loggedEvents = await testPrisma.webhookEvent.findMany({
      where: { externalEventId: { in: knownEvents.map((event) => event.id) } },
      select: { externalEventId: true, error: true },
    });

    expect(loggedEvents).toHaveLength(knownEvents.length);
    for (const row of loggedEvents) {
      expect(row.error).toBeNull();
    }
  });
});

