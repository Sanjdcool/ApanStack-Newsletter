/**
 * B02 T1.4 — Razorpay payment captured -> order created
 *
 * Flow covered:
 *  1) Live digital product exists for a publication
 *  2) Razorpay sends payment.captured webhook with publication/product notes
 *  3) Webhook creates a PAID order when no PENDING order exists
 */

import { createHmac } from "crypto";
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from "vitest";

vi.mock("@/lib/prisma", async () => {
  const { testPrisma } = await import("@/tests/helpers/db");
  return { default: testPrisma };
});

import { POST as razorpayWebhookPOST } from "@/app/api/webhooks/razorpay/route";
import { cleanupDatabase, disconnectTestDb, testPrisma } from "@/tests/helpers/db";
import {
  createTestProduct,
  createTestPublication,
  createTestUser,
} from "@/tests/helpers/fixtures";

const RAZORPAY_TEST_SECRET = "dummy_razorpay_wh_secret";

function signBody(body: string): string {
  return createHmac("sha256", RAZORPAY_TEST_SECRET).update(body).digest("hex");
}

function buildRazorpayWebhookRequest(event: object) {
  const body = JSON.stringify(event);
  return new Request("http://localhost:3000/api/webhooks/razorpay", {
    method: "POST",
    body,
    headers: {
      "Content-Type": "application/json",
      "x-razorpay-signature": signBody(body),
    },
  });
}

describe("B02 T1.4 — Razorpay payment captured flow", () => {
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

  it("creates a PAID order from payment.captured when no pending order exists", async () => {
    const creator = await testPrisma.user.create({ data: createTestUser() });
    const publication = await testPrisma.publication.create({
      data: createTestPublication(creator.id),
    });
    const product = await testPrisma.product.create({
      data: createTestProduct(publication.id, {
        type: "DIGITAL_DOWNLOAD",
        status: "LIVE",
        currency: "INR",
        price: 79900,
      }),
    });

    const buyerEmail = "b02-t14-buyer@example.com";

    const event = {
      event: "payment.captured",
      payload: {
        payment: {
          entity: {
            id: "pay_b02_t14_001",
            amount: 79900,
            currency: "INR",
            status: "captured",
            email: buyerEmail,
            notes: {
              publicationId: publication.id,
              productId: product.id,
              customerEmail: buyerEmail,
              customerName: "Razorpay Buyer",
            },
          },
        },
      },
    };

    const response = await razorpayWebhookPOST(buildRazorpayWebhookRequest(event));
    expect(response.status).toBe(200);
    const body = await response.json();
    expect(body.received).toBe(true);

    const createdOrder = await testPrisma.order.findFirst({
      where: { paymentId: "pay_b02_t14_001" },
    });

    expect(createdOrder).not.toBeNull();
    expect(createdOrder?.publicationId).toBe(publication.id);
    expect(createdOrder?.productId).toBe(product.id);
    expect(createdOrder?.customerEmail).toBe(buyerEmail);
    expect(createdOrder?.paymentProvider).toBe("razorpay");
    expect(createdOrder?.status).toBe("PAID");
    expect(createdOrder?.amount).toBe(79900);
    expect(createdOrder?.paidAt).not.toBeNull();
    expect(createdOrder?.downloadExpiresAt).not.toBeNull();

    const daysUntilExpiry =
      (createdOrder!.downloadExpiresAt!.getTime() - Date.now()) / (1000 * 60 * 60 * 24);
    expect(daysUntilExpiry).toBeGreaterThan(29);
    expect(daysUntilExpiry).toBeLessThan(31);
  });
});
