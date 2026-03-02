/**
 * B02 T1.5 - Discount code flow (Stripe)
 *
 * Flow covered:
 *  1) Reader starts checkout with a valid discount code
 *  2) Pending order is created with discounted amount + discountId
 *  3) Stripe webhook marks order PAID
 *  4) Discount usage counter increments
 */

import { NextRequest } from "next/server";
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from "vitest";

vi.mock("@/lib/prisma", async () => {
  const { testPrisma } = await import("@/tests/helpers/db");
  return { default: testPrisma };
});

const {
  mockGetSession,
  mockCustomersList,
  mockCustomersCreate,
  mockCheckoutSessionCreate,
  mockConstructEvent,
  mockRetrieveSubscription,
} = vi.hoisted(() => ({
  mockGetSession: vi.fn(),
  mockCustomersList: vi.fn(),
  mockCustomersCreate: vi.fn(),
  mockCheckoutSessionCreate: vi.fn(),
  mockConstructEvent: vi.fn(),
  mockRetrieveSubscription: vi.fn(),
}));

vi.mock("@/lib/session-cache", () => ({
  getSession: mockGetSession,
}));

vi.mock("@/lib/stripe", () => ({
  stripe: {
    customers: {
      list: mockCustomersList,
      create: mockCustomersCreate,
    },
    checkout: {
      sessions: {
        create: mockCheckoutSessionCreate,
      },
    },
    webhooks: {
      constructEvent: mockConstructEvent,
    },
    subscriptions: {
      retrieve: mockRetrieveSubscription,
    },
  },
  createCheckoutSession: vi.fn(),
  createPortalSession: vi.fn(),
}));

import { POST as readerCheckoutPOST } from "@/app/api/reader/checkout/route";
import { POST as stripeWebhookPOST } from "@/app/api/webhooks/stripe/route";
import { cleanupDatabase, disconnectTestDb, testPrisma } from "@/tests/helpers/db";
import {
  createTestProduct,
  createTestPublication,
  createTestSubscriber,
  createTestUser,
} from "@/tests/helpers/fixtures";

function setReaderCheckoutSession(userId: string, email: string, name = "Reader User") {
  mockGetSession.mockResolvedValue({
    user: { id: userId, email, name },
  });
}

function clearReaderCheckoutSession() {
  mockGetSession.mockResolvedValue(null);
}

function buildReaderCheckoutRequest(body: object) {
  return new NextRequest("http://localhost:3000/api/reader/checkout", {
    method: "POST",
    body: JSON.stringify(body),
    headers: { "Content-Type": "application/json" },
  } as never);
}

function buildStripeWebhookRequest(body: string, signature = "sig_test") {
  return new Request("http://localhost:3000/api/webhooks/stripe", {
    method: "POST",
    body,
    headers: {
      "Content-Type": "application/json",
      "stripe-signature": signature,
    },
  });
}

function fakeEvent(id: string, type: string, obj: object) {
  return { id, type, data: { object: obj } };
}

describe("B02 T1.5 - discount checkout flow", () => {
  beforeAll(async () => {
    await cleanupDatabase();
  });

  afterEach(async () => {
    await cleanupDatabase();
    clearReaderCheckoutSession();
    vi.resetAllMocks();
  });

  afterAll(async () => {
    await disconnectTestDb();
  });

  it("applies a valid discount code and links it to the paid order", async () => {
    const creator = await testPrisma.user.create({ data: createTestUser() });
    const buyer = await testPrisma.user.create({ data: createTestUser() });

    const publication = await testPrisma.publication.create({
      data: createTestPublication(creator.id),
    });

    await testPrisma.paymentSettings.create({
      data: {
        publicationId: publication.id,
        stripeEnabled: true,
        stripeConnected: true,
        stripeAccountId: "acct_b02_t15_001",
      },
    });

    const product = await testPrisma.product.create({
      data: createTestProduct(publication.id, {
        type: "DIGITAL_DOWNLOAD",
        status: "LIVE",
        stripePriceId: "price_b02_t15_001",
        price: 1000,
      }),
    });

    await testPrisma.subscriber.create({
      data: createTestSubscriber(publication.id, {
        email: buyer.email,
        status: "ACTIVE",
        subscriptionType: "FREE",
      }),
    });

    const discount = await testPrisma.discount.create({
      data: {
        publicationId: publication.id,
        name: "Spring Launch",
        code: "SAVE20",
        type: "PERCENTAGE",
        value: 20,
        status: "ACTIVE",
        productId: product.id,
      },
    });

    setReaderCheckoutSession(buyer.id, buyer.email);
    mockCustomersList.mockResolvedValueOnce({ data: [] });
    mockCustomersCreate.mockResolvedValueOnce({ id: "cus_b02_t15_001" });
    mockCheckoutSessionCreate.mockResolvedValueOnce({
      url: "https://checkout.stripe.com/pay/b02_t15_001",
    });

    const checkoutRes = await readerCheckoutPOST(
      buildReaderCheckoutRequest({
        publicationId: publication.id,
        productId: product.id,
        discountCode: "save20",
      }),
    );

    expect(checkoutRes.status).toBe(200);
    const checkoutBody = await checkoutRes.json();
    expect(checkoutBody.url).toBe("https://checkout.stripe.com/pay/b02_t15_001");

    const pendingOrder = await testPrisma.order.findFirst({
      where: {
        publicationId: publication.id,
        productId: product.id,
        customerEmail: buyer.email.toLowerCase(),
        status: "PENDING",
        paymentProvider: "stripe",
      },
      orderBy: { createdAt: "desc" },
    });

    expect(pendingOrder).not.toBeNull();
    expect(pendingOrder?.amount).toBe(800);
    expect(pendingOrder?.discountId).toBe(discount.id);
    expect(pendingOrder?.discountAmount).toBe(200);

    expect(mockCheckoutSessionCreate).toHaveBeenCalledWith(
      expect.objectContaining({
        mode: "payment",
        line_items: expect.arrayContaining([
          expect.objectContaining({
            price_data: expect.objectContaining({
              unit_amount: 800,
              currency: "usd",
            }),
          }),
        ]),
        metadata: expect.objectContaining({
          publicationId: publication.id,
          productId: product.id,
          userId: buyer.id,
          orderId: pendingOrder!.id,
          discountId: discount.id,
        }),
      }),
      expect.objectContaining({ stripeAccount: "acct_b02_t15_001" }),
    );

    mockConstructEvent.mockReturnValueOnce(
      fakeEvent("evt_b02_t15_pay_001", "checkout.session.completed", {
        mode: "payment",
        payment_intent: "pi_b02_t15_001",
        metadata: { orderId: pendingOrder!.id },
        customer_details: { email: buyer.email.toLowerCase() },
      }),
    );

    const webhookRes = await stripeWebhookPOST(buildStripeWebhookRequest("{}"));
    expect(webhookRes.status).toBe(200);

    const paidOrder = await testPrisma.order.findUnique({
      where: { id: pendingOrder!.id },
    });
    expect(paidOrder?.status).toBe("PAID");
    expect(paidOrder?.paymentId).toBe("pi_b02_t15_001");
    expect(paidOrder?.paidAt).not.toBeNull();

    const updatedDiscount = await testPrisma.discount.findUnique({
      where: { id: discount.id },
    });
    expect(updatedDiscount?.usedCount).toBe(1);
  });
});

