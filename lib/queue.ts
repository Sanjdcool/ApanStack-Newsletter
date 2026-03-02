import { Queue } from "bullmq";
import IORedis from "ioredis";

// Only initialize if REDIS_URL is configured — safe to import in any environment
const getConnection = () => {
  if (!process.env.REDIS_URL) return null;
  return new IORedis(process.env.REDIS_URL, {
    maxRetriesPerRequest: null,
    enableReadyCheck: false,
  });
};

let _connection: IORedis | null = null;
let _emailCampaignQueue: Queue | null = null;

export function getRedisConnection(): IORedis | null {
  if (!_connection) {
    _connection = getConnection();
  }
  return _connection;
}

export function getEmailCampaignQueue(): Queue | null {
  const connection = getRedisConnection();
  if (!connection) return null;
  if (!_emailCampaignQueue) {
    _emailCampaignQueue = new Queue("email-campaigns", { connection });
  }
  return _emailCampaignQueue;
}

export type EmailCampaignJobData = {
  campaignId: string;
  publicationId: string;
};

export async function enqueueEmailCampaign(data: EmailCampaignJobData): Promise<void> {
  const queue = getEmailCampaignQueue();
  if (!queue) {
    throw new Error(
      "Redis not configured. Set REDIS_URL in your environment variables to enable background email sending."
    );
  }
  await queue.add("send-campaign", data, {
    attempts: 3,
    backoff: { type: "exponential", delay: 5000 },
    removeOnComplete: { count: 100 },
    removeOnFail: { count: 50 },
  });
}

// ── Subscription sync queue ────────────────────────────────────────────────

let _subscriptionSyncQueue: Queue | null = null;

export function getSubscriptionSyncQueue(): Queue | null {
  const connection = getRedisConnection();
  if (!connection) return null;
  if (!_subscriptionSyncQueue) {
    _subscriptionSyncQueue = new Queue("subscription-sync", { connection });
  }
  return _subscriptionSyncQueue;
}

export async function enqueueSubscriptionSync(): Promise<void> {
  const queue = getSubscriptionSyncQueue();
  if (!queue) {
    throw new Error(
      "Redis not configured. Set REDIS_URL in your environment variables to enable background sync."
    );
  }
  await queue.add("sync", {}, {
    attempts: 2,
    backoff: { type: "exponential", delay: 10000 },
    removeOnComplete: { count: 20 },
    removeOnFail: { count: 20 },
  });
}

// ── Drip email queue ───────────────────────────────────────────────────────

let _dripQueue: Queue | null = null;

export function getDripQueue(): Queue | null {
  const connection = getRedisConnection();
  if (!connection) return null;
  if (!_dripQueue) {
    _dripQueue = new Queue("drip-emails", { connection });
  }
  return _dripQueue;
}

export type DripJobData = {
  enrollmentId: string;
};

export async function enqueueDripStep(
  data: DripJobData,
  delayMs = 0
): Promise<void> {
  const queue = getDripQueue();
  if (!queue) {
    throw new Error(
      "Redis not configured. Set REDIS_URL in your environment variables to enable drip emails."
    );
  }
  await queue.add("send-drip-step", data, {
    delay: delayMs,
    attempts: 3,
    backoff: { type: "exponential", delay: 5000 },
    removeOnComplete: { count: 200 },
    removeOnFail: { count: 100 },
  });
}
