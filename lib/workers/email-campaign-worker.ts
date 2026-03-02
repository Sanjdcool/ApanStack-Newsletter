/**
 * Email Campaign Worker
 *
 * Runs as a standalone process (not inside Next.js).
 * Start with: npx tsx lib/workers/email-campaign-worker.ts
 *
 * Processes email-campaigns queue jobs from BullMQ,
 * sending emails in batches to avoid overwhelming Resend rate limits.
 */

import { Worker, Job } from "bullmq";
import IORedis from "ioredis";
import { PrismaClient } from "@prisma/client";
import { Resend } from "resend";
import type { EmailCampaignJobData } from "@/lib/queue";

const BATCH_SIZE = 50; // Emails per batch (Resend free tier: 100/day, paid: bulk)
const BATCH_DELAY_MS = 200; // Wait between batches to respect rate limits

const prisma = new PrismaClient();
const resend = new Resend(process.env.RESEND_API_KEY);

async function processCampaign(job: Job<EmailCampaignJobData>) {
  const { campaignId, publicationId } = job.data;

  const campaign = await prisma.emailCampaign.findUnique({
    where: { id: campaignId },
    include: {
      publication: {
        select: { fromEmail: true, fromName: true, name: true },
      },
    },
  });

  if (!campaign) throw new Error(`Campaign ${campaignId} not found`);
  if (campaign.status === "SENT") return; // Idempotency guard

  // Mark as sending
  await prisma.emailCampaign.update({
    where: { id: campaignId },
    data: { status: "SENDING" },
  });

  const subscribers = await prisma.subscriber.findMany({
    where: { publicationId, status: "ACTIVE" },
    select: { id: true, email: true, firstName: true },
  });

  let sent = 0;
  let failed = 0;

  for (let i = 0; i < subscribers.length; i += BATCH_SIZE) {
    const batch = subscribers.slice(i, i + BATCH_SIZE);

    const results = await Promise.allSettled(
      batch.map((sub) =>
        resend.emails.send({
          from: campaign.publication.fromEmail
            ? `${campaign.publication.fromName || campaign.publication.name} <${campaign.publication.fromEmail}>`
            : `${campaign.publication.name} <onboarding@resend.dev>`,
          to: sub.email,
          subject: campaign.subjectLine,
          html: campaign.htmlContent,
        })
      )
    );

    sent += results.filter((r) => r.status === "fulfilled").length;
    failed += results.filter((r) => r.status === "rejected").length;

    // Report progress to BullMQ
    await job.updateProgress(Math.round(((i + batch.length) / subscribers.length) * 100));

    // Respect rate limits between batches
    if (i + BATCH_SIZE < subscribers.length) {
      await new Promise((resolve) => setTimeout(resolve, BATCH_DELAY_MS));
    }
  }

  // Mark campaign as sent
  await prisma.emailCampaign.update({
    where: { id: campaignId },
    data: {
      status: failed === subscribers.length ? "FAILED" : "SENT",
      sentAt: new Date(),
      totalSent: sent,
    },
  });

  console.log(`[Worker] Campaign ${campaignId} done. Sent: ${sent}, Failed: ${failed}`);
}

function startWorker() {
  if (!process.env.REDIS_URL) {
    console.error("[Worker] REDIS_URL not set. Cannot start email campaign worker.");
    process.exit(1);
  }

  const connection = new IORedis(process.env.REDIS_URL, {
    maxRetriesPerRequest: null,
    enableReadyCheck: false,
  });

  const worker = new Worker<EmailCampaignJobData>("email-campaigns", processCampaign, {
    connection,
    concurrency: 2, // Process 2 campaigns simultaneously
  });

  worker.on("completed", (job) => {
    console.log(`[Worker] Job ${job.id} completed`);
  });

  worker.on("failed", (job, err) => {
    console.error(`[Worker] Job ${job?.id} failed:`, err.message);
  });

  console.log("[Worker] Email campaign worker started. Waiting for jobs...");

  process.on("SIGTERM", async () => {
    await worker.close();
    await prisma.$disconnect();
    process.exit(0);
  });
}

startWorker();
