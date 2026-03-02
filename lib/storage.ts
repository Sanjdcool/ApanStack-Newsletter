/**
 * lib/storage.ts — Cloudflare R2 storage abstraction
 *
 * Uses AWS SDK v3 with R2's S3-compatible endpoint.
 * R2 credentials are separate from AWS — configure in:
 *   Cloudflare Dashboard → R2 → Manage R2 API Tokens
 *
 * Never call getSignedDownloadUrl / getPublicUrl directly from client components.
 * All download URLs must go through /api/orders/[id]/download (enforces access control).
 */

import {
  S3Client,
  PutObjectCommand,
  DeleteObjectCommand,
  HeadObjectCommand,
} from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { GetObjectCommand } from "@aws-sdk/client-s3";

// ── R2 client (lazy-initialized) ───────────────────────────────────────────

let _r2Client: S3Client | null = null;

function getR2Client(): S3Client {
  if (_r2Client) return _r2Client;

  const accountId = process.env.R2_ACCOUNT_ID;
  const accessKeyId = process.env.R2_ACCESS_KEY_ID;
  const secretAccessKey = process.env.R2_SECRET_ACCESS_KEY;

  if (!accountId || !accessKeyId || !secretAccessKey) {
    throw new Error(
      "R2 not configured. Set R2_ACCOUNT_ID, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY in .env",
    );
  }

  _r2Client = new S3Client({
    region: "auto",
    endpoint: `https://${accountId}.r2.cloudflarestorage.com`,
    credentials: { accessKeyId, secretAccessKey },
  });

  return _r2Client;
}

function getBucket(): string {
  const bucket = process.env.R2_BUCKET_NAME;
  if (!bucket) throw new Error("R2_BUCKET_NAME not set in .env");
  return bucket;
}

// ── Public API ─────────────────────────────────────────────────────────────

/**
 * Upload a file to R2.
 * @param key       Storage key, e.g. "products/{productId}/{filename}"
 * @param body      File contents as Buffer or Readable
 * @param mimeType  MIME type, e.g. "application/pdf"
 * @param sizeBytes File size in bytes
 */
export async function uploadFile(
  key: string,
  body: Buffer,
  mimeType: string,
  sizeBytes: number,
): Promise<void> {
  const client = getR2Client();
  await client.send(
    new PutObjectCommand({
      Bucket: getBucket(),
      Key: key,
      Body: body,
      ContentType: mimeType,
      ContentLength: sizeBytes,
      // No ACL — bucket is private by default on R2
    }),
  );
}

/**
 * Generate a time-limited presigned download URL.
 * Default expiry: 15 minutes (900 seconds).
 * Never store or cache this URL — generate fresh on each download request.
 */
export async function generateSignedDownloadUrl(
  key: string,
  expiresInSeconds = 900,
): Promise<string> {
  const client = getR2Client();
  const command = new GetObjectCommand({
    Bucket: getBucket(),
    Key: key,
  });
  return getSignedUrl(client, command, { expiresIn: expiresInSeconds });
}

/**
 * Delete a file from R2 (e.g. when creator deletes a product).
 */
export async function deleteFile(key: string): Promise<void> {
  const client = getR2Client();
  await client.send(
    new DeleteObjectCommand({
      Bucket: getBucket(),
      Key: key,
    }),
  );
}

/**
 * Check if a file exists in R2.
 */
export async function fileExists(key: string): Promise<boolean> {
  const client = getR2Client();
  try {
    await client.send(new HeadObjectCommand({ Bucket: getBucket(), Key: key }));
    return true;
  } catch {
    return false;
  }
}

/**
 * Build a deterministic storage key for a product file.
 * Format: products/{publicationId}/{productId}/{sanitizedFilename}
 */
export function buildProductFileKey(
  publicationId: string,
  productId: string,
  originalFilename: string,
): string {
  // Strip path traversal and non-safe characters
  const safe = originalFilename
    .replace(/[^a-zA-Z0-9._-]/g, "_")
    .replace(/\.{2,}/g, "_") // prevent ../
    .slice(0, 128);
  return `products/${publicationId}/${productId}/${safe}`;
}
