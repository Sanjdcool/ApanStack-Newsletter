import crypto from "crypto";

/**
 * Generate a cryptographically random unsubscribe token.
 * 32 bytes → 64 hex chars — long enough to prevent brute-force.
 */
export function generateUnsubscribeToken(): string {
  return crypto.randomBytes(32).toString("hex");
}
