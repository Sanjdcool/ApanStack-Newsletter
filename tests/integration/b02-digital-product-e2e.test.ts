/**
 * B02 T1.2 — End-to-end digital product flow (Stripe)
 *
 * Flow covered:
 *  1) Creator uploads digital file for a DIGITAL_DOWNLOAD product
 *  2) Buyer starts checkout via POST /api/reader/checkout (payment mode)
 *  3) Stripe emits checkout.session.completed (payment)
 *  4) Order moves PENDING -> PAID
 *  5) Buyer receives download redirect via GET /api/orders/[id]/download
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
  mockUploadFile,
  mockGenerateSignedDownloadUrl,
  mockBuildProductFileKey,
} = vi.hoisted(() => ({
  mockGetSession: vi.fn(),
  mockCustomersList: vi.fn(),
  mockCustomersCreate: vi.fn(),
  mockCheckoutSessionCreate: vi.fn(),
  mockConstructEvent: vi.fn(),
  mockRetrieveSubscription: vi.fn(),
  mockUploadFile: vi.fn(),
  mockGenerateSignedDownloadUrl: vi.fn(),
  mockBuildProductFileKey: vi.fn(
    (publicationId: string, productId: string, filename: string) =>
      `products/${publicationId}/${productId}/${filename}`,
  ),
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

vi.mock("@/lib/storage", () => ({
  uploadFile: mockUploadFile,
  generateSignedDownloadUrl: mockGenerateSignedDownloadUrl,
  buildProductFileKey: mockBuildProductFileKey,
  deleteFile: vi.fn(),
  fileExists: vi.fn(),
}));

import { POST as uploadFilePOST } from "@/app/api/monetize/products/upload-file/route";
import { POST as readerCheckoutPOST } from "@/app/api/reader/checkout/route";
import { POST as stripeWebhookPOST } from "@/app/api/webhooks/stripe/route";
import { GET as downloadGET } from "@/app/api/orders/[id]/download/route";
import { cleanupDatabase, disconnectTestDb, testPrisma } from "@/tests/helpers/db";
import { clearSession, mockSession } from "@/tests/helpers/auth";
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

describe("B02 T1.2 — digital product purchase to download", () => {
  beforeAll(async () => {
    await cleanupDatabase();
  });

  afterEach(async () => {
    await cleanupDatabase();
    clearReaderCheckoutSession();
    clearSession();
    vi.resetAllMocks();
  });

  afterAll(async () => {
    await disconnectTestDb();
  });

  it("creates pending order on checkout, marks PAID on webhook, then allows download redirect", async () => {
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
        stripeAccountId: "acct_b02_t12_001",
      },
    });

    const product = await testPrisma.product.create({
      data: createTestProduct(publication.id, {
        type: "DIGITAL_DOWNLOAD",
        status: "LIVE",
        stripePriceId: "price_b02_t12_digital_001",
      }),
    });

    await testPrisma.subscriber.create({
      data: createTestSubscriber(publication.id, {
        email: buyer.email,
        status: "ACTIVE",
        subscriptionType: "FREE",
      }),
    });

    // Step 1: creator uploads a digital file.
    mockSession({ userId: creator.id, email: creator.email });
    mockUploadFile.mockResolvedValueOnce(undefined);

    const formData = new FormData();
    formData.append("productId", product.id);
    formData.append(
      "file",
      new File([new Uint8Array([1, 2, 3, 4])], "starter-kit.pdf", {
        type: "application/pdf",
      }),
    );

    const uploadReq = {
      formData: async () => formData,
    } as unknown as NextRequest;
    const uploadRes = await uploadFilePOST(uploadReq);

    expect(uploadRes.status).toBe(200);
    const uploadBody = await uploadRes.json();
    expect(uploadBody.fileKey).toContain(product.id);
    expect(mockUploadFile).toHaveBeenCalled();

    const productAfterUpload = await testPrisma.product.findUnique({
      where: { id: product.id },
    });
    expect(productAfterUpload?.fileKey).toBeTruthy();

    // Step 2: buyer starts Stripe checkout (payment mode for digital download).
    setReaderCheckoutSession(buyer.id, buyer.email);
    mockCustomersList.mockResolvedValueOnce({ data: [] });
    mockCustomersCreate.mockResolvedValueOnce({ id: "cus_b02_t12_001" });
    mockCheckoutSessionCreate.mockResolvedValueOnce({
      url: "https://checkout.stripe.com/pay/b02_t12_001",
    });

    const checkoutRes = await readerCheckoutPOST(
      buildReaderCheckoutRequest({
        publicationId: publication.id,
        productId: product.id,
      }),
    );
    expect(checkoutRes.status).toBe(200);
    const checkoutBody = await checkoutRes.json();
    expect(checkoutBody.url).toBe("https://checkout.stripe.com/pay/b02_t12_001");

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

    expect(mockCheckoutSessionCreate).toHaveBeenCalledWith(
      expect.objectContaining({
        mode: "payment",
        metadata: expect.objectContaining({
          publicationId: publication.id,
          productId: product.id,
          userId: buyer.id,
          orderId: pendingOrder!.id,
        }),
      }),
      expect.objectContaining({ stripeAccount: "acct_b02_t12_001" }),
    );

    // Step 3: Stripe webhook confirms payment.
    mockConstructEvent.mockReturnValueOnce(
      fakeEvent("evt_b02_t12_pay_001", "checkout.session.completed", {
        mode: "payment",
        payment_intent: "pi_b02_t12_001",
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
    expect(paidOrder?.paymentId).toBe("pi_b02_t12_001");
    expect(paidOrder?.paidAt).not.toBeNull();

    // Step 4: buyer can download (302 redirect to signed URL).
    mockSession({ userId: buyer.id, email: buyer.email });
    mockGenerateSignedDownloadUrl.mockResolvedValueOnce(
      "https://r2.test.example.com/signed/starter-kit.pdf?X-Amz-Expires=900",
    );

    const downloadRes = await downloadGET(new Request("http://localhost"), {
      params: Promise.resolve({ id: pendingOrder!.id }),
    });

    expect(downloadRes.status).toBe(302);
    expect(downloadRes.headers.get("location")).toContain(
      "https://r2.test.example.com/signed/starter-kit.pdf",
    );
  });
});
