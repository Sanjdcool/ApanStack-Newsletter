/**
 * B02 T3.5 — Notification checks
 *
 * Verifies creator notifications are created for:
 *  - New subscriber verification (NEW_SUBSCRIBER)
 *  - Successful Stripe payment (PAYMENT_SUCCESS)
 *  - New comment on a post (NEW_COMMENT)
 */

import { NextRequest } from "next/server";
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from "vitest";

vi.mock("@/lib/prisma", async () => {
  const { testPrisma } = await import("@/tests/helpers/db");
  return { default: testPrisma };
});

const {
  mockGetSession,
  mockConstructEvent,
  mockRetrieveSubscription,
  mockSendEmail,
  mockRenderWelcomeEmail,
} = vi.hoisted(() => ({
  mockGetSession: vi.fn(),
  mockConstructEvent: vi.fn(),
  mockRetrieveSubscription: vi.fn(),
  mockSendEmail: vi.fn(),
  mockRenderWelcomeEmail: vi.fn(),
}));

vi.mock("@/lib/session-cache", () => ({
  getSession: mockGetSession,
}));

vi.mock("@/lib/stripe", () => ({
  stripe: {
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

vi.mock("@/lib/email", () => ({
  sendEmail: mockSendEmail,
}));

vi.mock("@/lib/render-email", () => ({
  renderWelcomeEmail: mockRenderWelcomeEmail,
}));

import { GET as verifyEmailGET } from "@/app/api/verify-email/route";
import { POST as stripeWebhookPOST } from "@/app/api/webhooks/stripe/route";
import { POST as postCommentPOST } from "@/app/api/posts/[id]/comments/route";
import { cleanupDatabase, disconnectTestDb, testPrisma } from "@/tests/helpers/db";
import {
  createTestPost,
  createTestProduct,
  createTestPublication,
  createTestSubscriber,
  createTestUser,
} from "@/tests/helpers/fixtures";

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

async function waitForNotification(check: () => Promise<boolean>, timeoutMs = 1000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    if (await check()) return;
    await new Promise((resolve) => setTimeout(resolve, 25));
  }
  throw new Error("Timed out waiting for notification");
}

describe("B02 T3.5 — creator notification flows", () => {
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

  it("creates NEW_SUBSCRIBER notification after email verification", async () => {
    const creator = await testPrisma.user.create({ data: createTestUser() });
    const publication = await testPrisma.publication.create({
      data: createTestPublication(creator.id),
    });

    mockRenderWelcomeEmail.mockResolvedValue("<p>welcome</p>");
    mockSendEmail.mockResolvedValue({ id: "email_test_001" });

    const token = "verify_b02_t35_token_001";
    await testPrisma.subscriber.create({
      data: createTestSubscriber(publication.id, {
        email: "new-subscriber@test.letterstack",
        status: "PENDING",
        verificationToken: token,
        verificationExpiry: new Date(Date.now() + 60 * 60 * 1000),
        confirmedAt: null,
      }),
    });

    const req = new NextRequest(`http://localhost:3000/api/verify-email?token=${token}`);
    const res = await verifyEmailGET(req);
    expect(res.status).toBe(200);

    const notif = await testPrisma.notification.findFirst({
      where: {
        userId: creator.id,
        type: "NEW_SUBSCRIBER",
      },
      orderBy: { createdAt: "desc" },
    });

    expect(notif).not.toBeNull();
    expect(notif?.title).toBe("New subscriber!");
    expect(notif?.body).toContain("new-subscriber@test.letterstack");
  });

  it("creates PAYMENT_SUCCESS notification for one-time Stripe product payment", async () => {
    const creator = await testPrisma.user.create({ data: createTestUser() });
    const publication = await testPrisma.publication.create({
      data: createTestPublication(creator.id),
    });
    const product = await testPrisma.product.create({
      data: createTestProduct(publication.id, {
        type: "DIGITAL_DOWNLOAD",
        status: "LIVE",
      }),
    });

    const order = await testPrisma.order.create({
      data: {
        publicationId: publication.id,
        productId: product.id,
        customerEmail: "buyer-notify@test.letterstack",
        customerName: "Buyer Notify",
        amount: 2500,
        currency: "USD",
        paymentProvider: "stripe",
        status: "PENDING",
      },
    });

    mockConstructEvent.mockReturnValueOnce(
      fakeEvent("evt_b02_t35_payment_001", "checkout.session.completed", {
        mode: "payment",
        payment_intent: "pi_b02_t35_001",
        metadata: { orderId: order.id },
        customer_details: { email: "buyer-notify@test.letterstack" },
      })
    );

    const res = await stripeWebhookPOST(buildStripeWebhookRequest("{}"));
    expect(res.status).toBe(200);

    const notif = await testPrisma.notification.findFirst({
      where: {
        userId: creator.id,
        type: "PAYMENT_SUCCESS",
      },
      orderBy: { createdAt: "desc" },
    });

    expect(notif).not.toBeNull();
    expect(notif?.title).toBe("New payment received");
    expect(notif?.body).toContain("buyer-notify@test.letterstack");
    expect(notif?.body).toContain("product purchase");
  });

  it("creates NEW_COMMENT notification for post author when another user comments", async () => {
    const author = await testPrisma.user.create({ data: createTestUser() });
    const commenter = await testPrisma.user.create({ data: createTestUser() });
    const publication = await testPrisma.publication.create({
      data: createTestPublication(author.id),
    });
    const post = await testPrisma.post.create({
      data: createTestPost(publication.id, {
        title: "Notification Test Post",
        status: "PUBLISHED",
      }),
    });

    mockGetSession.mockResolvedValue({
      user: {
        id: commenter.id,
        email: commenter.email,
        name: commenter.name,
        image: null,
      },
    });

    const req = new Request("http://localhost:3000/api/posts/comments", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ content: "Great post!" }),
    });

    const res = await postCommentPOST(req, { params: Promise.resolve({ id: post.id }) });
    expect(res.status).toBe(200);

    await waitForNotification(async () => {
      const count = await testPrisma.notification.count({
        where: {
          userId: author.id,
          type: "NEW_COMMENT",
          postId: post.id,
          actorId: commenter.id,
        },
      });
      return count > 0;
    });

    const notif = await testPrisma.notification.findFirst({
      where: {
        userId: author.id,
        type: "NEW_COMMENT",
        postId: post.id,
        actorId: commenter.id,
      },
      orderBy: { createdAt: "desc" },
    });

    expect(notif).not.toBeNull();
    expect(notif?.title).toBe("New comment on your post");
    expect(notif?.body).toContain("Notification Test Post");
  });
});
