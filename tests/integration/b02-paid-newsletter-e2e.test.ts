/**
 * B02 T1.1 — End-to-end paid newsletter flow (Stripe)
 *
 * Flow covered:
 *  1) Reader creates checkout session via POST /api/reader/checkout
 *  2) Stripe sends checkout.session.completed webhook
 *  3) Subscriber is upgraded to PAID
 *  4) GET /api/posts/[id]/access grants access to paid post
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

describe("B02 T1.1 — paid newsletter checkout to access", () => {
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

  it("upgrades reader to PAID after webhook and grants paid-post access", async () => {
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
        stripeAccountId: "acct_reader_paid_001",
      },
    });

    const product = await testPrisma.product.create({
      data: createTestProduct(publication.id, {
        type: "SUBSCRIPTION",
        status: "LIVE",
        stripePriceId: "price_reader_paid_monthly_001",
      }),
    });

    const paidPost = await testPrisma.post.create({
      data: createTestPost(publication.id, {
        isPaidContent: true,
        title: "Paid Deep Dive",
        slug: "paid-deep-dive",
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

    // ── Step 1: reader checkout ───────────────────────────────────────────────
    mockCustomersList.mockResolvedValueOnce({ data: [] });
    mockCustomersCreate.mockResolvedValueOnce({ id: "cus_reader_001" });
    mockCheckoutSessionCreate.mockResolvedValueOnce({
      url: "https://checkout.stripe.com/pay/reader_paid_001",
    });

    const checkoutRes = await readerCheckoutPOST(
      buildReaderCheckoutRequest({
        publicationId: publication.id,
        productId: product.id,
      })
    );

    expect(checkoutRes.status).toBe(200);
    const checkoutBody = await checkoutRes.json();
    expect(checkoutBody.url).toBe("https://checkout.stripe.com/pay/reader_paid_001");

    expect(mockCheckoutSessionCreate).toHaveBeenCalledWith(
      expect.objectContaining({
        mode: "subscription",
        metadata: expect.objectContaining({
          publicationId: publication.id,
          subscriberId: subscriber.id,
          productId: product.id,
          userId: reader.id,
          upgradeToType: "PAID",
        }),
      }),
      expect.objectContaining({ stripeAccount: "acct_reader_paid_001" }),
    );

    // Before webhook, paid post access should be denied.
    const preAccessRes = await postAccessGET(new Request("http://localhost"), {
      params: Promise.resolve({ id: paidPost.id }),
    });
    expect(preAccessRes.status).toBe(200);
    const preAccessBody = await preAccessRes.json();
    expect(preAccessBody.canAccess).toBe(false);
    expect(preAccessBody.reason).toBe("not_subscribed");

    // ── Step 2: Stripe webhook checkout.session.completed ────────────────────
    mockConstructEvent.mockReturnValueOnce(
      fakeEvent("evt_reader_paid_001", "checkout.session.completed", {
        customer: "cus_reader_001",
        mode: "subscription",
        subscription: "sub_reader_paid_001",
        metadata: {
          publicationId: publication.id,
          subscriberId: subscriber.id,
          productId: product.id,
          userId: reader.id,
          upgradeToType: "PAID",
        },
      }),
    );

    const webhookRes = await stripeWebhookPOST(buildStripeWebhookRequest("{}"));
    expect(webhookRes.status).toBe(200);

    const upgradedSubscriber = await testPrisma.subscriber.findUnique({
      where: { id: subscriber.id },
    });
    expect(upgradedSubscriber?.subscriptionType).toBe("PAID");
    expect(upgradedSubscriber?.status).toBe("ACTIVE");
    expect(upgradedSubscriber?.stripeSubscriptionId).toBe("sub_reader_paid_001");

    // ── Step 3: paid post access granted ─────────────────────────────────────
    const postAccessRes = await postAccessGET(new Request("http://localhost"), {
      params: Promise.resolve({ id: paidPost.id }),
    });
    expect(postAccessRes.status).toBe(200);
    const postAccessBody = await postAccessRes.json();
    expect(postAccessBody.canAccess).toBe(true);
  });
});

