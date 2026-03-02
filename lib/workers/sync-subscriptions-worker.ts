/**
 * Subscription Sync Worker
 *
 * Long-running process that:
 *  1. Processes manual sync jobs enqueued via /api/admin/sync-subscriptions
 *  2. Registers a repeating BullMQ job that auto-runs every 6 hours
 *
 * Start with:
 *   npx tsx lib/workers/sync-subscriptions-worker.ts
 */

import { Worker, Queue } from "bullmq";
import { getRedisConnection } from "@/lib/queue";
import { syncSubscriptions } from "@/lib/jobs/sync-subscriptions";

const QUEUE_NAME = "subscription-sync";

async function startWorker() {
  const connection = getRedisConnection();
  if (!connection) {
    console.error(
      "[sync-worker] REDIS_URL not set. Cannot start subscription sync worker.",
    );
    process.exit(1);
  }

  // ── Register repeating job (every 6 hours) ───────────────────────────
  const queue = new Queue(QUEUE_NAME, { connection });
  await queue.add(
    "sync",
    {},
    {
      repeat: { every: 6 * 60 * 60 * 1000 }, // 6 hours in ms
      jobId: "recurring-sync", // stable ID prevents duplicate repeating jobs
    },
  );
  console.log("[sync-worker] Repeating sync job registered (every 6 hours).");

  // ── Process jobs ─────────────────────────────────────────────────────
  const worker = new Worker(
    QUEUE_NAME,
    async () => {
      await syncSubscriptions();
    },
    { connection },
  );

  worker.on("completed", (job) => {
    console.log(`[sync-worker] Job ${job.id} completed`);
  });

  worker.on("failed", (job, err) => {
    console.error(`[sync-worker] Job ${job?.id} failed:`, err.message);
  });

  console.log("[sync-worker] Subscription sync worker started. Waiting for jobs...");
}

startWorker().catch((err) => {
  console.error("[sync-worker] Fatal error:", err);
  process.exit(1);
});
