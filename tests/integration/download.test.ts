/**
 * Integration tests: GET /api/orders/[id]/download
 *
 * Tests the 7-layer security chain for digital product downloads:
 *
 *  Layer 1: Auth — user must be authenticated
 *  Layer 2: Order existence — order must exist
 *  Layer 3: Ownership — order.customerEmail must match session.user.email (IDOR guard)
 *  Layer 4: Payment status — order must be PAID
 *  Layer 5: Product type — must be DIGITAL_DOWNLOAD with a fileKey
 *  Layer 6: Download limit — downloadCount must be < maxDownloads
 *  Layer 7: Expiry — downloadExpiresAt must be in the future
 *
 * Happy path: returns 302 redirect to signed URL.
 * The raw R2 object key is never exposed to the client.
 *
 * Uses the real test database (letterstack_test) via testPrisma.
 * @/lib/storage is mocked — no R2 calls.
 * @/lib/auth is mocked via the global setup.ts + mockSession() helper.
 */

import { vi, describe, it, expect, beforeAll, afterEach, afterAll } from "vitest";

// ── Mock @/lib/prisma to use the test DB ──────────────────────────────────────
vi.mock("@/lib/prisma", async () => {
  const { testPrisma } = await import("@/tests/helpers/db");
  return { default: testPrisma };
});

// ── Mock @/lib/storage — generateSignedDownloadUrl returns a fake R2 URL ──────
// vi.hoisted() ensures the mock variable is available inside the vi.mock() factory.
const { mockGenerateSignedDownloadUrl } = vi.hoisted(() => ({
  mockGenerateSignedDownloadUrl: vi.fn(),
}));

vi.mock("@/lib/storage", () => ({
  generateSignedDownloadUrl: mockGenerateSignedDownloadUrl,
  uploadFile: vi.fn(),
  deleteFile: vi.fn(),
  fileExists: vi.fn(),
  buildProductFileKey: vi.fn(),
}));

import { GET } from "@/app/api/orders/[id]/download/route";
import { testPrisma, cleanupDatabase, disconnectTestDb } from "@/tests/helpers/db";
import { mockSession, clearSession } from "@/tests/helpers/auth";
import {
  createTestUser,
  createTestPublication,
  createTestProduct,
  createTestOrder,
} from "@/tests/helpers/fixtures";

// ── Constants ─────────────────────────────────────────────────────────────────
const SIGNED_URL = "https://r2.test.example.com/signed/file.pdf?X-Amz-Expires=900";

// ── Request helpers ───────────────────────────────────────────────────────────
function buildDownloadRequest(orderId: string) {
  return {
    req: new Request(`http://localhost:3000/api/orders/${orderId}/download`),
    params: Promise.resolve({ id: orderId }),
  };
}

// ═══════════════════════════════════════════════════════════════════════════════

describe("GET /api/orders/[id]/download — security chain", () => {
  // Shared test fixtures (created once, cleaned up after each test)
  let ownerUserId: string;
  let ownerEmail: string;
  let pubId: string;
  let productId: string;

  beforeAll(async () => {
    await cleanupDatabase();

    // Create the base fixtures shared across all tests
    const user = await testPrisma.user.create({ data: createTestUser() });
    ownerUserId = user.id;
    ownerEmail = user.email;

    const pub = await testPrisma.publication.create({
      data: createTestPublication(ownerUserId),
    });
    pubId = pub.id;

    const product = await testPrisma.product.create({
      data: createTestProduct(pubId, {
        type: "DIGITAL_DOWNLOAD",
        status: "LIVE",
        fileKey: "products/pub123/ebook.pdf",
      }),
    });
    productId = product.id;
  });

  afterEach(async () => {
    // Remove only orders between tests (preserve user/publication/product)
    await testPrisma.order.deleteMany({});
    vi.resetAllMocks();
    clearSession(); // re-establish auth() → null after reset
  });

  afterAll(async () => {
    await cleanupDatabase();
    await disconnectTestDb();
  });

  // ── Layer 1: Auth ─────────────────────────────────────────────────────────

  it("Layer 1 — returns 401 when user is not authenticated", async () => {
    clearSession(); // auth() returns null
    const { req, params } = buildDownloadRequest("order_fake_001");
    const res = await GET(req, { params });
    expect(res.status).toBe(401);
  });

  // ── Layer 2: Order existence ──────────────────────────────────────────────

  it("Layer 2 — returns 404 when order does not exist", async () => {
    mockSession({ userId: ownerUserId, email: ownerEmail });
    const { req, params } = buildDownloadRequest("order_does_not_exist");
    const res = await GET(req, { params });
    expect(res.status).toBe(404);
  });

  // ── Layer 3: Ownership (IDOR guard) ───────────────────────────────────────

  it("Layer 3 — returns 403 when order belongs to a different email (IDOR)", async () => {
    // Create an order belonging to someone else
    const order = await testPrisma.order.create({
      data: createTestOrder(pubId, productId, {
        customerEmail: "other.buyer@example.com", // NOT ownerEmail
        status: "PAID",
      }),
    });

    mockSession({ userId: ownerUserId, email: ownerEmail }); // session email ≠ order email

    const { req, params } = buildDownloadRequest(order.id);
    const res = await GET(req, { params });
    expect(res.status).toBe(403);
  });

  it("Layer 3 — ownership check is case-insensitive", async () => {
    // Order has uppercase email; session has lowercase
    const order = await testPrisma.order.create({
      data: createTestOrder(pubId, productId, {
        customerEmail: ownerEmail.toUpperCase(),
        status: "PAID",
        downloadCount: 0,
        maxDownloads: 5,
        downloadExpiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      }),
    });

    mockSession({ userId: ownerUserId, email: ownerEmail.toLowerCase() });
    mockGenerateSignedDownloadUrl.mockResolvedValueOnce(SIGNED_URL);

    const { req, params } = buildDownloadRequest(order.id);
    const res = await GET(req, { params });
    // Case-insensitive match → should succeed (not 403)
    expect(res.status).toBe(302);
  });

  // ── Layer 4: Payment status ───────────────────────────────────────────────

  it("Layer 4 — returns 402 when order is not paid (PENDING)", async () => {
    const order = await testPrisma.order.create({
      data: createTestOrder(pubId, productId, {
        customerEmail: ownerEmail,
        status: "PENDING",
        paidAt: null,
      }),
    });

    mockSession({ userId: ownerUserId, email: ownerEmail });

    const { req, params } = buildDownloadRequest(order.id);
    const res = await GET(req, { params });
    expect(res.status).toBe(402);
  });

  it("Layer 4 — returns 402 when order is REFUNDED", async () => {
    const order = await testPrisma.order.create({
      data: createTestOrder(pubId, productId, {
        customerEmail: ownerEmail,
        status: "REFUNDED",
      }),
    });

    mockSession({ userId: ownerUserId, email: ownerEmail });

    const { req, params } = buildDownloadRequest(order.id);
    const res = await GET(req, { params });
    expect(res.status).toBe(402);
  });

  // ── Layer 5a: Product type ────────────────────────────────────────────────

  it("Layer 5a — returns 400 when product is not a DIGITAL_DOWNLOAD", async () => {
    const ebook = await testPrisma.product.create({
      data: createTestProduct(pubId, {
        type: "ONE_TIME", // not DIGITAL_DOWNLOAD — valid ProductType
        status: "LIVE",
      }),
    });
    const order = await testPrisma.order.create({
      data: createTestOrder(pubId, ebook.id, {
        customerEmail: ownerEmail,
        status: "PAID",
      }),
    });

    mockSession({ userId: ownerUserId, email: ownerEmail });

    const { req, params } = buildDownloadRequest(order.id);
    const res = await GET(req, { params });
    expect(res.status).toBe(400);
  });

  // ── Layer 5b: File key presence ───────────────────────────────────────────

  it("Layer 5b — returns 404 when product has no fileKey", async () => {
    const noKey = await testPrisma.product.create({
      data: createTestProduct(pubId, {
        type: "DIGITAL_DOWNLOAD",
        fileKey: null, // no file uploaded yet
        status: "LIVE",
      }),
    });
    const order = await testPrisma.order.create({
      data: createTestOrder(pubId, noKey.id, {
        customerEmail: ownerEmail,
        status: "PAID",
      }),
    });

    mockSession({ userId: ownerUserId, email: ownerEmail });

    const { req, params } = buildDownloadRequest(order.id);
    const res = await GET(req, { params });
    expect(res.status).toBe(404);
  });

  // ── Layer 6: Download limit ───────────────────────────────────────────────

  it("Layer 6 — returns 403 DOWNLOAD_LIMIT_REACHED when count >= maxDownloads", async () => {
    const order = await testPrisma.order.create({
      data: createTestOrder(pubId, productId, {
        customerEmail: ownerEmail,
        status: "PAID",
        downloadCount: 3,
        maxDownloads: 3, // count == limit → denied
        downloadExpiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
      }),
    });

    mockSession({ userId: ownerUserId, email: ownerEmail });

    const { req, params } = buildDownloadRequest(order.id);
    const res = await GET(req, { params });
    expect(res.status).toBe(403);
    const body = await res.json();
    expect(body.code).toBe("DOWNLOAD_LIMIT_REACHED");
  });

  it("Layer 6 — returns 403 when downloadCount exceeds maxDownloads", async () => {
    const order = await testPrisma.order.create({
      data: createTestOrder(pubId, productId, {
        customerEmail: ownerEmail,
        status: "PAID",
        downloadCount: 5,
        maxDownloads: 3, // count > limit → denied
        downloadExpiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
      }),
    });

    mockSession({ userId: ownerUserId, email: ownerEmail });

    const { req, params } = buildDownloadRequest(order.id);
    const res = await GET(req, { params });
    expect(res.status).toBe(403);
  });

  it("Layer 6 — allows download when count is one below the limit", async () => {
    const order = await testPrisma.order.create({
      data: createTestOrder(pubId, productId, {
        customerEmail: ownerEmail,
        status: "PAID",
        downloadCount: 2,
        maxDownloads: 3, // count < limit → must allow
        downloadExpiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
      }),
    });

    mockSession({ userId: ownerUserId, email: ownerEmail });
    mockGenerateSignedDownloadUrl.mockResolvedValueOnce(SIGNED_URL);

    const { req, params } = buildDownloadRequest(order.id);
    const res = await GET(req, { params });
    expect(res.status).toBe(302);
  });

  // ── Layer 7: Download expiry ──────────────────────────────────────────────

  it("Layer 7 — returns 410 DOWNLOAD_EXPIRED when downloadExpiresAt is in the past", async () => {
    const expiredDate = new Date(Date.now() - 1000); // 1 second ago
    const order = await testPrisma.order.create({
      data: createTestOrder(pubId, productId, {
        customerEmail: ownerEmail,
        status: "PAID",
        downloadCount: 0,
        maxDownloads: 3,
        downloadExpiresAt: expiredDate,
      }),
    });

    mockSession({ userId: ownerUserId, email: ownerEmail });

    const { req, params } = buildDownloadRequest(order.id);
    const res = await GET(req, { params });
    expect(res.status).toBe(410);
    const body = await res.json();
    expect(body.code).toBe("DOWNLOAD_EXPIRED");
    expect(body.expiredAt).toBeDefined();
  });

  it("Layer 7 — allows download when downloadExpiresAt is null (no expiry set)", async () => {
    const order = await testPrisma.order.create({
      data: createTestOrder(pubId, productId, {
        customerEmail: ownerEmail,
        status: "PAID",
        downloadCount: 0,
        maxDownloads: 3,
        downloadExpiresAt: null, // no expiry
      }),
    });

    mockSession({ userId: ownerUserId, email: ownerEmail });
    mockGenerateSignedDownloadUrl.mockResolvedValueOnce(SIGNED_URL);

    const { req, params } = buildDownloadRequest(order.id);
    const res = await GET(req, { params });
    expect(res.status).toBe(302);
  });

  // ── Happy path ────────────────────────────────────────────────────────────

  it("Happy path — returns 302 redirect to signed URL when all checks pass", async () => {
    const order = await testPrisma.order.create({
      data: createTestOrder(pubId, productId, {
        customerEmail: ownerEmail,
        status: "PAID",
        downloadCount: 0,
        maxDownloads: 3,
        downloadExpiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
      }),
    });

    mockSession({ userId: ownerUserId, email: ownerEmail });
    mockGenerateSignedDownloadUrl.mockResolvedValueOnce(SIGNED_URL);

    const { req, params } = buildDownloadRequest(order.id);
    const res = await GET(req, { params });

    // Must redirect — never return the file URL directly in the JSON body
    expect(res.status).toBe(302);
    expect(res.headers.get("location")).toBe(SIGNED_URL);

    // generateSignedDownloadUrl called with the product's fileKey and 15-min TTL
    expect(mockGenerateSignedDownloadUrl).toHaveBeenCalledWith(
      "products/pub123/ebook.pdf",
      900
    );
  });

  it("Happy path — raw R2 fileKey is never returned in the response body", async () => {
    const order = await testPrisma.order.create({
      data: createTestOrder(pubId, productId, {
        customerEmail: ownerEmail,
        status: "PAID",
        downloadCount: 0,
        maxDownloads: 3,
        downloadExpiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
      }),
    });

    mockSession({ userId: ownerUserId, email: ownerEmail });
    mockGenerateSignedDownloadUrl.mockResolvedValueOnce(SIGNED_URL);

    const { req, params } = buildDownloadRequest(order.id);
    const res = await GET(req, { params });

    // 302 Redirect — no body to leak
    expect(res.status).toBe(302);

    // The Location header must point to the signed URL, NOT the raw key
    const location = res.headers.get("location");
    expect(location).toBe(SIGNED_URL);
    expect(location).not.toContain("fileKey");
    expect(location).not.toContain("products/pub123/ebook.pdf");
  });

  it("returns 502 when R2 signed URL generation fails", async () => {
    const order = await testPrisma.order.create({
      data: createTestOrder(pubId, productId, {
        customerEmail: ownerEmail,
        status: "PAID",
        downloadCount: 0,
        maxDownloads: 3,
        downloadExpiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
      }),
    });

    mockSession({ userId: ownerUserId, email: ownerEmail });
    mockGenerateSignedDownloadUrl.mockRejectedValueOnce(new Error("R2 unavailable"));

    const { req, params } = buildDownloadRequest(order.id);
    const res = await GET(req, { params });
    expect(res.status).toBe(502);
  });
});
