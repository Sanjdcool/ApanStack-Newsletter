import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { generateSignedDownloadUrl } from "@/lib/storage";

// GET /api/orders/[id]/download
//
// Security model:
//   1. User must be authenticated
//   2. Order must belong to the authenticated user (by customerEmail == user.email)
//   3. Order must be PAID
//   4. Product must be DIGITAL_DOWNLOAD with a fileKey
//   5. downloadCount must be < maxDownloads
//   6. downloadExpiresAt must be in the future (if set)
//   7. On pass: increment downloadCount, redirect 302 to signed URL (15-min expiry)
//
// The signed URL is generated fresh each time and is NOT stored anywhere.
// The raw R2 object key is NEVER returned to the client.

export async function GET(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  // ── 1. Auth ─────────────────────────────────────────────────────────────
  const session = await auth();
  if (!session?.user?.id || !session.user.email) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id: orderId } = await params;

  // ── 2. Load order with product ───────────────────────────────────────────
  const order = await prisma.order.findUnique({
    where: { id: orderId },
    include: {
      product: {
        select: { type: true, fileKey: true, fileMimeType: true, name: true },
      },
    },
  });

  if (!order) {
    return NextResponse.json({ error: "Order not found" }, { status: 404 });
  }

  // ── 3. Ownership check — IDOR prevention ──────────────────────────────────
  // Orders are tied to customerEmail (not userId) since buyers may not have accounts.
  // We match against the session user's email.
  if (order.customerEmail.toLowerCase() !== session.user.email.toLowerCase()) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  // ── 4. Payment status ────────────────────────────────────────────────────
  if (order.status !== "PAID") {
    return NextResponse.json(
      { error: "Order has not been paid." },
      { status: 402 },
    );
  }

  // ── 5. Product type + file key ────────────────────────────────────────────
  if (order.product.type !== "DIGITAL_DOWNLOAD") {
    return NextResponse.json(
      { error: "This order does not include a downloadable file." },
      { status: 400 },
    );
  }

  const fileKey = order.product.fileKey;
  if (!fileKey) {
    return NextResponse.json(
      { error: "File not yet available. Please contact support." },
      { status: 404 },
    );
  }

  // ── 6. Download limit ────────────────────────────────────────────────────
  if (order.downloadCount >= order.maxDownloads) {
    return NextResponse.json(
      {
        error: `Download limit reached. You have downloaded this file ${order.maxDownloads} time(s).`,
        code: "DOWNLOAD_LIMIT_REACHED",
      },
      { status: 403 },
    );
  }

  // ── 7. Download expiry ────────────────────────────────────────────────────
  if (order.downloadExpiresAt && order.downloadExpiresAt < new Date()) {
    return NextResponse.json(
      {
        error: "Download link has expired. Please contact support to renew.",
        code: "DOWNLOAD_EXPIRED",
        expiredAt: order.downloadExpiresAt.toISOString(),
      },
      { status: 410 },
    );
  }

  // ── 8. Generate signed URL (15-minute window) ─────────────────────────────
  let signedUrl: string;
  try {
    signedUrl = await generateSignedDownloadUrl(fileKey, 900);
  } catch (err) {
    console.error("[download] Failed to generate signed URL:", err);
    return NextResponse.json(
      { error: "Could not generate download link. Please try again." },
      { status: 502 },
    );
  }

  // ── 9. Increment download counter (non-blocking — fire and forget) ─────────
  prisma.order
    .update({
      where: { id: orderId },
      data: { downloadCount: { increment: 1 } },
    })
    .catch((err: unknown) => {
      console.error("[download] Failed to increment downloadCount:", err);
    });

  // ── 10. Redirect to signed URL ─────────────────────────────────────────────
  // 302 (temporary) so the URL is never cached by the browser.
  return NextResponse.redirect(signedUrl, 302);
}
