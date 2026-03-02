import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { uploadFile, buildProductFileKey } from "@/lib/storage";

// POST /api/monetize/products/upload-file
//
// Accepts a multipart form with:
//   - file:      the digital file to upload (max 100 MB)
//   - productId: must belong to the authenticated user's publication
//
// Returns: { fileKey, fileSize, fileMimeType }
// The front-end should then PATCH /api/monetize/products/[id] to save these fields.

const MAX_FILE_SIZE = 100 * 1024 * 1024; // 100 MB

// Allowed MIME types for digital downloads
const ALLOWED_MIME_TYPES = new Set([
  "application/pdf",
  "application/zip",
  "application/x-zip-compressed",
  "application/epub+zip",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  "application/vnd.openxmlformats-officedocument.presentationml.presentation",
  "image/jpeg",
  "image/png",
  "image/gif",
  "image/webp",
  "video/mp4",
  "audio/mpeg",
  "audio/mp4",
  "text/plain",
  "text/csv",
]);

export async function POST(req: NextRequest) {
  // ── 1. Auth ────────────────────────────────────────────────────────────
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  // ── 2. Parse multipart form ────────────────────────────────────────────
  let formData: FormData;
  try {
    formData = await req.formData();
  } catch {
    return NextResponse.json({ error: "Invalid multipart request" }, { status: 400 });
  }

  const file = formData.get("file");
  const productId = formData.get("productId");

  if (!file || typeof file === "string") {
    return NextResponse.json({ error: "file is required" }, { status: 400 });
  }
  if (!productId || typeof productId !== "string") {
    return NextResponse.json({ error: "productId is required" }, { status: 400 });
  }

  // ── 3. Validate file ───────────────────────────────────────────────────
  if (file.size > MAX_FILE_SIZE) {
    return NextResponse.json(
      { error: "File too large. Maximum size is 100 MB." },
      { status: 413 },
    );
  }

  const mimeType = file.type || "application/octet-stream";
  if (!ALLOWED_MIME_TYPES.has(mimeType)) {
    return NextResponse.json(
      { error: `File type '${mimeType}' is not allowed.` },
      { status: 415 },
    );
  }

  // ── 4. Verify product ownership ────────────────────────────────────────
  const product = await prisma.product.findFirst({
    where: { id: productId, publication: { userId: session.user.id } },
    select: { id: true, publicationId: true, type: true },
  });

  if (!product) {
    return NextResponse.json({ error: "Product not found" }, { status: 404 });
  }

  if (product.type !== "DIGITAL_DOWNLOAD") {
    return NextResponse.json(
      { error: "File uploads are only allowed for DIGITAL_DOWNLOAD products." },
      { status: 400 },
    );
  }

  // ── 5. Upload to R2 ────────────────────────────────────────────────────
  const fileKey = buildProductFileKey(
    product.publicationId,
    product.id,
    file.name,
  );

  const buffer = Buffer.from(await file.arrayBuffer());

  try {
    await uploadFile(fileKey, buffer, mimeType, file.size);
  } catch (err) {
    console.error("[upload-file] R2 upload failed:", err);
    return NextResponse.json(
      { error: "File upload failed. Please try again." },
      { status: 502 },
    );
  }

  // ── 6. Save file metadata to product ──────────────────────────────────
  await prisma.product.update({
    where: { id: product.id },
    data: {
      fileKey,
      fileSize: file.size,
      fileMimeType: mimeType,
    },
  });

  return NextResponse.json({
    fileKey,
    fileSize: file.size,
    fileMimeType: mimeType,
  });
}
