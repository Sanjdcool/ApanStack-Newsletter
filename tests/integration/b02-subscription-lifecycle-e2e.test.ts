/**
 * B02 T1.3 — Subscription cancel/re-subscribe lifecycle (Stripe)
 *
 * Flow covered:
 *  1) Reader upgrades to paid subscription -> paid post access granted
 *  2) Subscription is cancelled -> paid access revoked
 *  3) Reader re-subscribes -> paid access restored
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
import { GET as postAccessGET } from "@/app/api/posts/[id]/access/route";
import { POST as stripeWebhookPOST } from "@/app/api/webhooks/stripe/route";
import { cleanupDatabase, disconnectTestDb, testPrisma } from "@/tests/helpers/db";
import {
  createTestPost,
  createTestProduct,
  createTestPublication,
  createTestSubscriber,
  createTestUser,
} from "@/tests/helpers/fixtures";

function setReaderSession(userId: string, email: string, name = "Reader User") {
  mockGetSession.mockResolvedValue({
    user: { id: userId, email, name },
  });
}

function clearSession() {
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

describe("B02 T1.3 — subscription cancel/re-subscribe lifecycle", () => {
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

  it("revokes paid access on cancellation and restores access on re-subscribe", async () => {
    const creator = await testPrisma.user.create({ data: createTestUser() });
    const reader = await testPrisma.user.create({ data: createTestUser() });

    const publication = await testPrisma.publication.create({
      data: createTestPublication(creator.id),
    });

    await testPrisma.paymentSettings.create({
      data: {
        publicationId: publication.id,
        stripeEnabled: true,
        stripeConnected: true,
        stripeAccountId: "acct_b02_t13_001",
      },
    });

    const subscriptionProduct = await testPrisma.product.create({
      data: createTestProduct(publication.id, {
        type: "SUBSCRIPTION",
        status: "LIVE",
        stripePriceId: "price_b02_t13_sub_001",
      }),
    });

    const paidPost = await testPrisma.post.create({
      data: createTestPost(publication.id, {
        isPaidContent: true,
        title: "Paid Retention Deep Dive",
        slug: "paid-retention-deep-dive",
      }),
    });

    const subscriber = await testPrisma.subscriber.create({
      data: createTestSubscriber(publication.id, {
        email: reader.email,
        status: "ACTIVE",
        subscriptionType: "FREE",
      }),
    });

    setReaderSession(reader.id, reader.email);

    // ── Initial paid subscribe ───────────────────────────────────────────────
    mockCustomersList.mockResolvedValueOnce({ data: [] });
    mockCustomersCreate.mockResolvedValueOnce({ id: "cus_b02_t13_001" });
    mockCheckoutSessionCreate.mockResolvedValueOnce({
      url: "https://checkout.stripe.com/pay/b02_t13_first",
    });

    const firstCheckoutRes = await readerCheckoutPOST(
      buildReaderCheckoutRequest({
        publicationId: publication.id,
        productId: subscriptionProduct.id,
      }),
    );
    expect(firstCheckoutRes.status).toBe(200);

    mockConstructEvent.mockReturnValueOnce(
      fakeEvent("evt_b02_t13_first_paid", "checkout.session.completed", {
        customer: "cus_b02_t13_001",
        mode: "subscription",
        subscription: "sub_b02_t13_first",
        metadata: {
          publicationId: publication.id,
          subscriberId: subscriber.id,
          productId: subscriptionProduct.id,
          userId: reader.id,
          upgradeToType: "PAID",
        },
      }),
    );

    const firstPaidWebhookRes = await stripeWebhookPOST(buildStripeWebhookRequest("{}"));
    expect(firstPaidWebhookRes.status).toBe(200);

    const firstPaidSub = await testPrisma.subscriber.findUnique({ where: { id: subscriber.id } });
    expect(firstPaidSub?.subscriptionType).toBe("PAID");
    expect(firstPaidSub?.status).toBe("ACTIVE");
    expect(firstPaidSub?.stripeSubscriptionId).toBe("sub_b02_t13_first");

    const accessWhilePaid = await postAccessGET(new Request("http://localhost"), {
      params: Promise.resolve({ id: paidPost.id }),
    });
    expect(accessWhilePaid.status).toBe(200);
    const accessWhilePaidBody = await accessWhilePaid.json();
    expect(accessWhilePaidBody.canAccess).toBe(true);

    // ── Cancellation webhook -> access revoked ───────────────────────────────
    mockConstructEvent.mockReturnValueOnce(
      fakeEvent("evt_b02_t13_cancel", "customer.subscription.deleted", {
        id: "sub_b02_t13_first",
        customer: "cus_b02_t13_001",
        items: { data: [] },
      }),
    );

    const cancelWebhookRes = await stripeWebhookPOST(buildStripeWebhookRequest("{}"));
    expect(cancelWebhookRes.status).toBe(200);

    const canceledSub = await testPrisma.subscriber.findUnique({ where: { id: subscriber.id } });
    expect(canceledSub?.subscriptionType).toBe("FREE");
    expect(canceledSub?.status).toBe("ACTIVE");
    expect(canceledSub?.stripeSubscriptionId).toBeNull();

    const accessAfterCancel = await postAccessGET(new Request("http://localhost"), {
      params: Promise.resolve({ id: paidPost.id }),
    });
    expect(accessAfterCancel.status).toBe(200);
    const accessAfterCancelBody = await accessAfterCancel.json();
    expect(accessAfterCancelBody.canAccess).toBe(false);
    expect(accessAfterCancelBody.reason).toBe("not_subscribed");

    // ── Re-subscribe -> access restored ──────────────────────────────────────
    mockCustomersList.mockResolvedValueOnce({
      data: [{ id: "cus_b02_t13_001" }],
    });
    mockCheckoutSessionCreate.mockResolvedValueOnce({
      url: "https://checkout.stripe.com/pay/b02_t13_second",
    });

    const secondCheckoutRes = await readerCheckoutPOST(
      buildReaderCheckoutRequest({
        publicationId: publication.id,
        productId: subscriptionProduct.id,
      }),
    );
    expect(secondCheckoutRes.status).toBe(200);

    mockConstructEvent.mockReturnValueOnce(
      fakeEvent("evt_b02_t13_repaid", "checkout.session.completed", {
        customer: "cus_b02_t13_001",
        mode: "subscription",
        subscription: "sub_b02_t13_second",
        metadata: {
          publicationId: publication.id,
          subscriberId: subscriber.id,
          productId: subscriptionProduct.id,
          userId: reader.id,
          upgradeToType: "PAID",
        },
      }),
    );

    const secondPaidWebhookRes = await stripeWebhookPOST(buildStripeWebhookRequest("{}"));
    expect(secondPaidWebhookRes.status).toBe(200);

    const repaidSub = await testPrisma.subscriber.findUnique({ where: { id: subscriber.id } });
    expect(repaidSub?.subscriptionType).toBe("PAID");
    expect(repaidSub?.status).toBe("ACTIVE");
    expect(repaidSub?.stripeSubscriptionId).toBe("sub_b02_t13_second");

    const accessAfterResubscribe = await postAccessGET(new Request("http://localhost"), {
      params: Promise.resolve({ id: paidPost.id }),
    });
    expect(accessAfterResubscribe.status).toBe(200);
    const accessAfterResubscribeBody = await accessAfterResubscribe.json();
    expect(accessAfterResubscribeBody.canAccess).toBe(true);
  });
});

