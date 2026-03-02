import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { syncSubscriptions } from "@/lib/jobs/sync-subscriptions";
import { enqueueSubscriptionSync } from "@/lib/queue";
import { resolveAdminAccess } from "@/lib/admin-auth";

// POST /api/admin/sync-subscriptions
//
// Manual trigger for the subscription sync job.
// - If Redis is available: enqueues a background job (returns immediately).
// - If Redis is unavailable: runs the sync inline (may be slow).
//
// Protected by:
//   1. Session auth (must be logged in)
//   2. ADMIN_SECRET header (must match env var) — prevents CSRF from non-admin users

export async function POST(req: Request) {
  // ── 1. Session auth ───────────────────────────────────────────────────
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  // ── 2. Admin secret check ─────────────────────────────────────────────
  const adminAccess = resolveAdminAccess({
    sessionEmail: session.user.email,
    providedSecret: req.headers.get("x-admin-secret"),
  });
  if (!adminAccess.authorized) {
    return NextResponse.json(
      {
        error: adminAccess.configured
          ? "Forbidden"
          : "Admin access is not configured",
      },
      { status: 403 }
    );
  }

  // ── 3. Try async via BullMQ, fall back to inline ───────────────────────
  try {
    await enqueueSubscriptionSync();
    return NextResponse.json({ queued: true, message: "Sync job enqueued" });
  } catch {
    // Redis unavailable — run inline
    const result = await syncSubscriptions();
    return NextResponse.json({ queued: false, result });
  }
}
